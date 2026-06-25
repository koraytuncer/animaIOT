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
import { AccountType } from '@repo/types';
import { AdminService } from './admin.service';
import { TicketsService } from '../tickets/tickets.service';
import {
  UpdateFirmDto,
  AssignDevicesDto,
  AdminCreateDeviceDto,
  AdminUpdateDeviceDto,
  DeviceConfigDto,
  FirmwareUpdateDto,
  UnassignDeviceDto,
} from './admin.dto';
import { UpdateTicketDto } from '../tickets/tickets.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { ResponseMessage } from '../../common/decorators/response-message.decorator';
import { MESSAGES } from '../../common/messages';

@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(AccountType.Admin)
export class AdminController {
  constructor(
    private readonly adminService: AdminService,
    private readonly ticketsService: TicketsService,
  ) {}

  // --- Firmalar ---

  @Get('firms')
  listFirms() {
    return this.adminService.listFirms();
  }

  @Get('firms/:id')
  getFirm(@Param('id') id: string) {
    return this.adminService.getFirm(id);
  }

  @Post('firms/:id/approve')
  @ResponseMessage(MESSAGES.firms.success.approved)
  approveFirm(@Param('id') id: string) {
    return this.adminService.approveFirm(id);
  }

  @Put('firms/:id')
  @ResponseMessage(MESSAGES.firms.success.updated)
  updateFirm(@Param('id') id: string, @Body() dto: UpdateFirmDto) {
    return this.adminService.updateFirm(id, dto);
  }

  @Post('firms/:id/apikey')
  @ResponseMessage(MESSAGES.firms.success.apiKeyRegenerated)
  regenerateApiKey(@Param('id') id: string) {
    return this.adminService.regenerateApiKey(id);
  }

  @Post('firms/:id/assign-devices')
  @ResponseMessage(MESSAGES.firms.success.devicesAssigned)
  assignDevices(@Param('id') id: string, @Body() dto: AssignDevicesDto) {
    return this.adminService.assignDevices(id, dto);
  }

  // --- Cihazlar ---

  @Get('devices')
  listDevices() {
    return this.adminService.listDevices();
  }

  @Post('devices')
  @ResponseMessage(MESSAGES.devices.success.created)
  createDevice(@Body() dto: AdminCreateDeviceDto) {
    return this.adminService.createDevice(dto);
  }

  @Get('devices/:id')
  getDevice(@Param('id') id: string) {
    return this.adminService.getDevice(id);
  }

  @Put('devices/:id')
  @ResponseMessage(MESSAGES.devices.success.updated)
  updateDevice(@Param('id') id: string, @Body() dto: AdminUpdateDeviceDto) {
    return this.adminService.updateDevice(id, dto);
  }

  @Delete('devices/:id')
  @ResponseMessage(MESSAGES.devices.success.deleted)
  removeDevice(@Param('id') id: string) {
    return this.adminService.removeDevice(id);
  }

  @Put('devices/:id/config')
  @ResponseMessage(MESSAGES.devices.success.updated)
  updateConfig(@Param('id') id: string, @Body() dto: DeviceConfigDto) {
    return this.adminService.updateConfig(id, dto);
  }

  @Post('devices/:id/firmware')
  @ResponseMessage(MESSAGES.devices.success.updated)
  updateFirmware(@Param('id') id: string, @Body() dto: FirmwareUpdateDto) {
    return this.adminService.updateFirmware(id, dto);
  }

  @Post('devices/:id/unassign')
  @ResponseMessage(MESSAGES.devices.success.unassigned)
  unassignDevice(@Param('id') id: string, @Body() dto: UnassignDeviceDto) {
    return this.adminService.unassignDevice(id, dto);
  }

  // --- Destek Talepleri ---

  @Get('tickets')
  listTickets() {
    return this.ticketsService.listAll();
  }

  @Put('tickets/:id')
  @ResponseMessage(MESSAGES.tickets.success.updated)
  updateTicket(@Param('id') id: string, @Body() dto: UpdateTicketDto) {
    return this.ticketsService.update(id, dto);
  }
}
