import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import { AccountType, AdminRole } from '@repo/types';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../../common/guards/roles.guard';
import { Roles } from '../../../common/decorators/roles.decorator';
import { MinAdminRole } from '../../../common/decorators/admin-role.decorator';
import { ResponseMessage } from '../../../common/decorators/response-message.decorator';
import { MESSAGES } from '../../../common/messages';
import { AdminDevicesService } from '../services/admin-devices.service';
import {
  AdminBulkCreateDeviceDto,
  AdminCreateDeviceDto,
  AdminUpdateDeviceDto,
  BulkDeviceConfigDto,
  DeviceConfigDto,
  FirmwareUpdateDto,
  UnassignDeviceDto,
} from '../dto/admin-device.dto';

@Controller('admin/devices')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(AccountType.Admin)
export class AdminDevicesController {
  constructor(private readonly adminDevicesService: AdminDevicesService) {}

  @Get()
  listDevices() {
    return this.adminDevicesService.listDevices();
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
  getDevice(@Param('id') id: string) {
    return this.adminDevicesService.getDevice(id);
  }

  @Put(':id')
  @ResponseMessage(MESSAGES.devices.success.updated)
  updateDevice(@Param('id') id: string, @Body() dto: AdminUpdateDeviceDto) {
    return this.adminDevicesService.updateDevice(id, dto);
  }

  @Delete(':id')
  @ResponseMessage(MESSAGES.devices.success.deleted)
  @MinAdminRole(AdminRole.Admin, AdminRole.SuperAdmin)
  removeDevice(@Param('id') id: string) {
    return this.adminDevicesService.removeDevice(id);
  }

  @Put(':id/config')
  @ResponseMessage(MESSAGES.devices.success.updated)
  updateConfig(@Param('id') id: string, @Body() dto: DeviceConfigDto) {
    return this.adminDevicesService.updateConfig(id, dto);
  }

  @Post(':id/firmware')
  @ResponseMessage(MESSAGES.devices.success.updated)
  updateFirmware(@Param('id') id: string, @Body() dto: FirmwareUpdateDto) {
    return this.adminDevicesService.updateFirmware(id, dto);
  }

  @Post(':id/unassign')
  @ResponseMessage(MESSAGES.devices.success.unassigned)
  unassignDevice(@Param('id') id: string, @Body() dto: UnassignDeviceDto) {
    return this.adminDevicesService.unassignFromFirm(id, dto);
  }
}
