import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiCookieAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Permissions } from '../common/decorators/permissions.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../common/guards/permissions.guard';
import {
  CreateOrderDto,
  UpdateOrderStageDto,
} from './dto/order.dto';
import { OrdersService } from './orders.service';
import { User } from '@prisma/client';

@ApiTags('orders')
@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post()
  @ApiOperation({ summary: 'Place a new customer order (storefront checkout)' })
  create(@Body() dto: CreateOrderDto) {
    return this.ordersService.create(dto);
  }

  @Get('track/:orderId')
  @ApiOperation({ summary: 'Track an order by its AG-xxxxxx ID' })
  track(@Param('orderId') orderId: string) {
    return this.ordersService.track(orderId);
  }

  @Get()
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @Permissions('manage_orders')
  @ApiCookieAuth('ag_session')
  @ApiOperation({ summary: 'List all customer orders with items (admin only)' })
  findAll() {
    return this.ordersService.findAll();
  }

  @Patch(':id/stage')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @Permissions('manage_orders')
  @ApiCookieAuth('ag_session')
  @ApiOperation({ summary: 'Advance or set the fulfillment stage of an order' })
  updateStage(
    @Param('id') id: string,
    @Body() dto: UpdateOrderStageDto,
    @CurrentUser() _user: User,
  ) {
    return this.ordersService.updateStage(id, dto.stage);
  }
}
