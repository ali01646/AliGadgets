import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { ApiCookieAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { User } from '@prisma/client';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import {
  AdminOnly,
  Permissions,
} from '../common/decorators/permissions.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../common/guards/permissions.guard';
import { CatalogService } from './catalog.service';
import {
  SaveBrandDto,
  SaveCategoryDto,
  SaveProductDto,
  UpdateInventoryDto,
} from './dto/catalog.dto';

@ApiTags('catalog')
@Controller('catalog')
export class CatalogController {
  constructor(private readonly catalogService: CatalogService) {}

  @Get()
  @ApiOperation({ summary: 'Merged storefront catalog snapshot from PostgreSQL' })
  getSnapshot() {
    return this.catalogService.getSnapshot();
  }

  // ---- Categories ----

  @Put('categories/:id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @Permissions('manage_taxonomy')
  @ApiCookieAuth('ag_session')
  @ApiOperation({ summary: 'Create or update a category and its sub-categories' })
  saveCategory(
    @Param('id') id: string,
    @Body() dto: SaveCategoryDto,
    @CurrentUser() user: User,
  ) {
    return this.catalogService.saveCategory(id, dto, user.email);
  }

  @Delete('categories/:id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @Permissions('manage_taxonomy')
  @ApiCookieAuth('ag_session')
  @ApiOperation({ summary: 'Archive a category from the storefront' })
  archiveCategory(@Param('id') id: string, @CurrentUser() user: User) {
    return this.catalogService.archiveCategory(id, user.email);
  }

  // ---- Brands ----

  @Put('brands/:id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @Permissions('manage_taxonomy')
  @ApiCookieAuth('ag_session')
  @ApiOperation({ summary: 'Create or update an authorized brand' })
  saveBrand(
    @Param('id') id: string,
    @Body() dto: SaveBrandDto,
    @CurrentUser() user: User,
  ) {
    return this.catalogService.saveBrand(id, dto, user.email);
  }

  @Delete('brands/:id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @Permissions('manage_taxonomy')
  @ApiCookieAuth('ag_session')
  @ApiOperation({ summary: 'Archive a brand from the storefront' })
  archiveBrand(@Param('id') id: string, @CurrentUser() user: User) {
    return this.catalogService.archiveBrand(id, user.email);
  }

  // ---- Products ----

  @Put('products/:id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @Permissions('manage_products')
  @ApiCookieAuth('ag_session')
  @ApiOperation({ summary: 'Create or update a full product record' })
  saveProduct(
    @Param('id') id: string,
    @Body() dto: SaveProductDto,
    @CurrentUser() user: User,
  ) {
    return this.catalogService.saveProduct(id, dto, user.email);
  }

  @Patch('products/:id/inventory')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @Permissions('manage_inventory')
  @ApiCookieAuth('ag_session')
  @ApiOperation({ summary: 'Update stock status, BDT variant prices and promo flags only' })
  updateInventory(
    @Param('id') id: string,
    @Body() dto: UpdateInventoryDto,
    @CurrentUser() user: User,
  ) {
    return this.catalogService.updateInventory(id, dto, user.email);
  }

  @Delete('products/:id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @Permissions('manage_products')
  @ApiCookieAuth('ag_session')
  @ApiOperation({ summary: 'Archive a product from the storefront' })
  archiveProduct(@Param('id') id: string, @CurrentUser() user: User) {
    return this.catalogService.archiveProduct(id, user.email);
  }

  @Delete('products/:id/permanent')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @AdminOnly()
  @ApiCookieAuth('ag_session')
  @ApiOperation({ summary: 'Permanently delete a product row (Super Admin only)' })
  deleteProductPermanent(@Param('id') id: string) {
    return this.catalogService.deleteProductPermanent(id);
  }

  // ---- Starter catalog ----

  @Post('sync-starter')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @AdminOnly()
  @ApiCookieAuth('ag_session')
  @ApiOperation({ summary: 'Upsert the bundled starter catalog into PostgreSQL' })
  syncStarter(@CurrentUser() user: User) {
    return this.catalogService.syncStarter(user.email);
  }
}
