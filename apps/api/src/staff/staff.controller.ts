import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiCookieAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { User } from '@prisma/client';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Permissions } from '../common/decorators/permissions.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../common/guards/permissions.guard';
import { SaveStaffDto } from './dto/staff.dto';
import { StaffService } from './staff.service';

@ApiTags('staff')
@Controller('staff')
@UseGuards(JwtAuthGuard, PermissionsGuard)
@ApiCookieAuth('ag_session')
export class StaffController {
  constructor(private readonly staffService: StaffService) {}

  @Get()
  @Permissions('manage_staff')
  @ApiOperation({ summary: 'List staff accounts and their field permissions' })
  list() {
    return this.staffService.list();
  }

  @Post()
  @Permissions('manage_staff')
  @ApiOperation({
    summary: 'Create or update a staff member (new accounts receive a one-time temporary password)',
  })
  save(@Body() dto: SaveStaffDto, @CurrentUser() actor: User) {
    return this.staffService.save(dto, actor);
  }

  @Delete(':email')
  @Permissions('manage_staff')
  @ApiOperation({ summary: 'Revoke a staff member account' })
  remove(@Param('email') email: string, @CurrentUser() actor: User) {
    return this.staffService.remove(email, actor);
  }
}
