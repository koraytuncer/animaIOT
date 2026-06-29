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
  UseInterceptors,
  UploadedFile,
  BadRequestException,
  StreamableFile,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Express } from 'express';
import { AccountType } from '@repo/types';
import { AdminService } from './admin.service';
import { TicketsService } from '../tickets/tickets.service';
import { AdminFirmwareService } from './admin-firmware.service';
import { AdminAuditService } from './admin-audit.service';
import { AdminUsersService } from './admin-users.service';
import { AdminWebhooksService } from './admin-webhooks.service';
import { AdminSettingsService } from './admin-settings.service';
import { AdminGatewaysService } from './admin-gateways.service';
import { AdminConfigProfilesService } from './admin-config-profiles.service';
import {
  UpdateFirmDto,
  AssignDevicesDto,
  AdminCreateDeviceDto,
  AdminBulkCreateDeviceDto,
  AdminUpdateDeviceDto,
  DeviceConfigDto,
  FirmwareUpdateDto,
  UnassignDeviceDto,
  BulkDeviceConfigDto,
} from './admin.dto';
import {
  FirmwareUploadDto,
  FirmwareRolloutDto,
  CreateAdminUserDto,
  UpdateAdminUserDto,
  CreateWebhookDto,
  UpdateWebhookDto,
  UpdateSystemSettingsDto,
  UpdateSmtpSettingsDto,
  CreateGatewayDto,
  UpdateGatewayDto,
  CreateConfigProfileDto,
  UpdateConfigProfileDto,
} from './admin-new.dto';
import { UpdateTicketDto } from '../tickets/tickets.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { ResponseMessage } from '../../common/decorators/response-message.decorator';
import { MESSAGES } from '../../common/messages';
import {
  createFirmwareUploadOptions,
  getFirmwareMaxBytes,
} from './firmware-upload.config';

@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(AccountType.Admin)
export class AdminController {
  constructor(
    private readonly adminService: AdminService,
    private readonly ticketsService: TicketsService,
    private readonly firmwareService: AdminFirmwareService,
    private readonly auditService: AdminAuditService,
    private readonly usersService: AdminUsersService,
    private readonly webhooksService: AdminWebhooksService,
    private readonly settingsService: AdminSettingsService,
    private readonly gatewaysService: AdminGatewaysService,
    private readonly configProfilesService: AdminConfigProfilesService,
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

  @Post('devices/bulk')
  @ResponseMessage(MESSAGES.devices.success.created)
  bulkCreateDevices(@Body() dto: AdminBulkCreateDeviceDto) {
    return this.adminService.bulkCreateDevices(dto);
  }

  @Put('devices/bulk-config')
  @ResponseMessage(MESSAGES.devices.success.updated)
  bulkUpdateConfig(@Body() dto: BulkDeviceConfigDto) {
    return this.adminService.bulkUpdateConfig(dto);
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

  // --- OTA & Firmware ---

  @Get('firmware')
  listFirmware() {
    return this.firmwareService.listFirmware();
  }

  @Get('firmware/:id/download')
  async downloadFirmware(@Param('id') id: string) {
    const { stream, fileName, size } = await this.firmwareService.getFirmwareFile(id);
    return new StreamableFile(stream, {
      type: 'application/octet-stream',
      disposition: `attachment; filename="${encodeURIComponent(fileName)}"`,
      length: size,
    });
  }

  @Get('firmware/:id')
  getFirmware(@Param('id') id: string) {
    return this.firmwareService.getFirmware(id);
  }

  @Get('firmware/:id/devices')
  listFirmwareDevices(@Param('id') id: string) {
    return this.firmwareService.listDevicesByFirmware(id);
  }

  @Post('firmware')
  @ResponseMessage(MESSAGES.admin.firmware.success.uploaded)
  @UseInterceptors(FileInterceptor('file', createFirmwareUploadOptions(getFirmwareMaxBytes())))
  uploadFirmware(
    @Body() dto: FirmwareUploadDto,
    @UploadedFile() file: Express.Multer.File | undefined,
  ) {
    if (!file) {
      throw new BadRequestException(MESSAGES.admin.firmware.error.fileRequired);
    }
    return this.firmwareService.uploadFirmware(dto, file);
  }

  @Delete('firmware/:id')
  @ResponseMessage(MESSAGES.admin.firmware.success.deleted)
  removeFirmware(@Param('id') id: string) {
    return this.firmwareService.removeFirmware(id);
  }

  @Post('firmware/:id/rollout')
  @ResponseMessage(MESSAGES.admin.firmware.success.rolloutCreated)
  createRollout(@Param('id') id: string, @Body() dto: FirmwareRolloutDto) {
    return this.firmwareService.createRollout({ ...dto, firmwareId: id });
  }

  // --- Aktivite Loglari ---

  @Get('audit-logs')
  listAuditLogs(
    @Query('action') action?: string,
    @Query('adminUserId') adminUserId?: string,
    @Query('from') from?: string,
    @Query('to') to?: string,
  ) {
    return this.auditService.listAuditLogs({
      action,
      adminUserId,
      startDate: from,
      endDate: to,
    });
  }

  // --- Ekip & Yetkiler (Admin Kullanicilar) ---

  @Get('users')
  listAdminUsers() {
    return this.usersService.listAdminUsers();
  }

  @Get('users/:id')
  getAdminUser(@Param('id') id: string) {
    return this.usersService.getAdminUser(id);
  }

  @Post('users')
  @ResponseMessage(MESSAGES.admin.users.success.created)
  createAdminUser(@Body() dto: CreateAdminUserDto) {
    return this.usersService.createAdminUser(dto);
  }

  @Put('users/:id')
  @ResponseMessage(MESSAGES.admin.users.success.updated)
  updateAdminUser(@Param('id') id: string, @Body() dto: UpdateAdminUserDto) {
    return this.usersService.updateAdminUser(id, dto);
  }

  @Delete('users/:id')
  @ResponseMessage(MESSAGES.admin.users.success.deleted)
  removeAdminUser(@Param('id') id: string) {
    return this.usersService.removeAdminUser(id);
  }

  // --- Entegrasyonlar & Webhook'lar ---

  @Get('webhooks')
  listWebhooks() {
    return this.webhooksService.listWebhooks();
  }

  @Get('webhooks/:id')
  getWebhook(@Param('id') id: string) {
    return this.webhooksService.getWebhook(id);
  }

  @Post('webhooks')
  @ResponseMessage(MESSAGES.admin.webhooks.success.created)
  createWebhook(@Body() dto: CreateWebhookDto) {
    return this.webhooksService.createWebhook(dto);
  }

  @Put('webhooks/:id')
  @ResponseMessage(MESSAGES.admin.webhooks.success.updated)
  updateWebhook(@Param('id') id: string, @Body() dto: UpdateWebhookDto) {
    return this.webhooksService.updateWebhook(id, dto);
  }

  @Delete('webhooks/:id')
  @ResponseMessage(MESSAGES.admin.webhooks.success.deleted)
  removeWebhook(@Param('id') id: string) {
    return this.webhooksService.removeWebhook(id);
  }

  @Get('webhooks/:id/deliveries')
  getWebhookDeliveries(@Param('id') id: string) {
    return this.webhooksService.getDeliveries(id);
  }

  @Post('webhooks/:id/test')
  @ResponseMessage(MESSAGES.admin.webhooks.success.tested)
  testWebhook(@Param('id') id: string) {
    return this.webhooksService.testWebhook(id);
  }

  // --- Sistem Ayarlari ---

  @Get('settings')
  getSettings() {
    return this.settingsService.getSettings();
  }

  @Put('settings')
  @ResponseMessage(MESSAGES.admin.settings.success.updated)
  updateSettings(@Body() dto: UpdateSystemSettingsDto) {
    return this.settingsService.updateSettings(dto);
  }

  @Get('settings/smtp')
  getSmtp() {
    return this.settingsService.getSmtp();
  }

  @Put('settings/smtp')
  @ResponseMessage(MESSAGES.admin.settings.success.smtpUpdated)
  updateSmtp(@Body() dto: UpdateSmtpSettingsDto) {
    return this.settingsService.updateSmtp(dto);
  }

  @Post('settings/smtp/test')
  @ResponseMessage(MESSAGES.admin.settings.success.smtpTested)
  testSmtp() {
    return this.settingsService.testSmtp();
  }

  // --- Gateway'ler ---

  @Get('gateways')
  listGateways() {
    return this.gatewaysService.listGateways();
  }

  @Get('gateways/:id')
  getGateway(@Param('id') id: string) {
    return this.gatewaysService.getGateway(id);
  }

  @Post('gateways')
  @ResponseMessage(MESSAGES.admin.gateways.success.created)
  createGateway(@Body() dto: CreateGatewayDto) {
    return this.gatewaysService.createGateway(dto);
  }

  @Put('gateways/:id')
  @ResponseMessage(MESSAGES.admin.gateways.success.updated)
  updateGateway(@Param('id') id: string, @Body() dto: UpdateGatewayDto) {
    return this.gatewaysService.updateGateway(id, dto);
  }

  @Delete('gateways/:id')
  @ResponseMessage(MESSAGES.admin.gateways.success.deleted)
  removeGateway(@Param('id') id: string) {
    return this.gatewaysService.removeGateway(id);
  }

  // --- Konfigürasyon Profilleri ---

  @Get('config-profiles')
  listConfigProfiles() {
    return this.configProfilesService.listProfiles();
  }

  @Get('config-profiles/:id')
  getConfigProfile(@Param('id') id: string) {
    return this.configProfilesService.getProfile(id);
  }

  @Post('config-profiles')
  @ResponseMessage(MESSAGES.devices.success.updated) // custom response message or generic
  createConfigProfile(@Body() dto: CreateConfigProfileDto) {
    return this.configProfilesService.createProfile(dto);
  }

  @Put('config-profiles/:id')
  @ResponseMessage(MESSAGES.devices.success.updated)
  updateConfigProfile(@Param('id') id: string, @Body() dto: UpdateConfigProfileDto) {
    return this.configProfilesService.updateProfile(id, dto);
  }

  @Delete('config-profiles/:id')
  @ResponseMessage(MESSAGES.devices.success.deleted)
  removeConfigProfile(@Param('id') id: string) {
    return this.configProfilesService.removeProfile(id);
  }
}

