import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { AccountType, AdminRole, AuditAction } from '@repo/types';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { Roles } from '../../../common/decorators/roles.decorator';
import { MinAdminRole } from '../../../common/decorators/admin-role.decorator';
import { ResponseMessage } from '../../../common/decorators/response-message.decorator';
import { CurrentAuditActor } from '../../../common/decorators/current-audit-actor.decorator';
import { MESSAGES } from '../../../common/messages';
import { ParseObjectIdPipe } from '../../../common/pipes/parse-object-id.pipe';
import { PaginationQueryDto } from '../../../common/dto/pagination-query.dto';
import { AdminDevicesService } from '../services/admin-devices.service';
import {
  AuditLogsService,
  type AuditActor,
} from '../../audit-logs/services/audit-logs.service';
import {
  AdminBulkCreateDeviceDto,
  AdminCreateDeviceDto,
  AdminUpdateDeviceDto,
  BulkDeleteDeviceDto,
  BulkDeviceConfigDto,
  DeviceConfigDto,
  FirmwareUpdateDto,
  UnassignDeviceDto,
} from '../dto/admin-device.dto';

@Controller('admin/devices')
@UseGuards(JwtAuthGuard)
@Roles(AccountType.Admin)
export class AdminDevicesController {
  constructor(
    private readonly adminDevicesService: AdminDevicesService,
    private readonly auditLogs: AuditLogsService,
  ) {}

  @Get()
  listDevices(@Query() query: PaginationQueryDto) {
    return this.adminDevicesService.listDevices(query);
  }

  @Post()
  @ResponseMessage(MESSAGES.devices.success.created)
  createDevice(@Body() dto: AdminCreateDeviceDto) {
    return this.adminDevicesService.createDevice(dto);
  }

  @Post('bulk')
  @ResponseMessage(MESSAGES.devices.success.created)
  bulkCreateDevices(@Body() dto: AdminBulkCreateDeviceDto) {
    return this.adminDevicesService.bulkCreateDevices(dto);
  }

  @Put('bulk-config')
  @ResponseMessage(MESSAGES.devices.success.updated)
  bulkUpdateConfig(@Body() dto: BulkDeviceConfigDto) {
    return this.adminDevicesService.bulkUpdateConfig(dto);
  }

  @Get(':id')
  getDevice(@Param('id', ParseObjectIdPipe) id: string) {
    return this.adminDevicesService.getDevice(id);
  }

  @Put(':id')
  @ResponseMessage(MESSAGES.devices.success.updated)
  updateDevice(@Param('id', ParseObjectIdPipe) id: string, @Body() dto: AdminUpdateDeviceDto) {
    return this.adminDevicesService.updateDevice(id, dto);
  }

  @Delete('bulk')
  @ResponseMessage(MESSAGES.devices.success.deleted)
  @MinAdminRole(AdminRole.Admin, AdminRole.SuperAdmin)
  async bulkRemoveDevices(
    @Body() dto: BulkDeleteDeviceDto,
    @CurrentAuditActor() actor: AuditActor,
  ) {
    const result = await this.adminDevicesService.bulkRemoveDevices(dto.deviceIds);
    await this.auditLogs.record({
      action: AuditAction.DeviceDeleted,
      actor,
      targetEntity: 'device',
      targetId: 'bulk',
      details: {
        requested: dto.deviceIds.length,
        deletedCount: result.deletedCount,
        failedIds: result.failedIds,
      },
    });
    return result;
  }

  @Delete(':id')
  @ResponseMessage(MESSAGES.devices.success.deleted)
  @MinAdminRole(AdminRole.Admin, AdminRole.SuperAdmin)
  async removeDevice(
    @Param('id', ParseObjectIdPipe) id: string,
    @CurrentAuditActor() actor: AuditActor,
  ) {
    await this.adminDevicesService.removeDevice(id);
    await this.auditLogs.record({
      action: AuditAction.DeviceDeleted,
      actor,
      targetEntity: 'device',
      targetId: id,
    });
  }

  @Put(':id/config')
  @ResponseMessage(MESSAGES.devices.success.updated)
  updateConfig(@Param('id', ParseObjectIdPipe) id: string, @Body() dto: DeviceConfigDto) {
    return this.adminDevicesService.updateConfig(id, dto);
  }

  @Post(':id/firmware')
  @ResponseMessage(MESSAGES.devices.success.updated)
  updateFirmware(@Param('id', ParseObjectIdPipe) id: string, @Body() dto: FirmwareUpdateDto) {
    return this.adminDevicesService.updateFirmware(id, dto);
  }

  @Post(':id/unassign')
  @ResponseMessage(MESSAGES.devices.success.unassigned)
  unassignDevice(@Param('id', ParseObjectIdPipe) id: string, @Body() dto: UnassignDeviceDto) {
    return this.adminDevicesService.unassignFromPartner(id, dto);
  }
}
