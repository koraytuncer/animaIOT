import { Controller, Get, Post, Put, Body, Param, UseGuards } from '@nestjs/common';
import { AccountType } from '@repo/types';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { Roles } from '../../../common/decorators/roles.decorator';
import { ResponseMessage } from '../../../common/decorators/response-message.decorator';
import { MESSAGES } from '../../../common/messages';
import { AdminFirmsService } from '../services/admin-firms.service';
import {
  CreateFirmDto,
  UpdateFirmDto,
  UpdateFirmInfoDto,
  AssignDevicesDto,
} from '../dto/admin-firms.dto';

@Controller('admin/firms')
@UseGuards(JwtAuthGuard)
@Roles(AccountType.Admin)
export class AdminFirmsController {
  constructor(private readonly adminFirmsService: AdminFirmsService) {}

  @Get()
  listFirms() {
    return this.adminFirmsService.listFirms();
  }

  @Post()
  @ResponseMessage(MESSAGES.firms.success.created)
  createFirm(@Body() dto: CreateFirmDto) {
    return this.adminFirmsService.createFirm(dto);
  }

  @Get(':id')
  getFirm(@Param('id') id: string) {
    return this.adminFirmsService.getFirm(id);
  }

  @Post(':id/approve')
  @ResponseMessage(MESSAGES.firms.success.approved)
  approveFirm(@Param('id') id: string) {
    return this.adminFirmsService.approveFirm(id);
  }

  @Put(':id/info')
  @ResponseMessage(MESSAGES.firms.success.updated)
  updateFirmInfo(@Param('id') id: string, @Body() dto: UpdateFirmInfoDto) {
    return this.adminFirmsService.updateFirmInfo(id, dto);
  }

  @Put(':id')
  @ResponseMessage(MESSAGES.firms.success.updated)
  updateFirm(@Param('id') id: string, @Body() dto: UpdateFirmDto) {
    return this.adminFirmsService.updateFirm(id, dto);
  }

  @Post(':id/apikey')
  @ResponseMessage(MESSAGES.firms.success.apiKeyRegenerated)
  regenerateApiKey(@Param('id') id: string) {
    return this.adminFirmsService.regenerateApiKey(id);
  }

  @Post(':id/assign-devices')
  @ResponseMessage(MESSAGES.firms.success.devicesAssigned)
  assignDevices(@Param('id') id: string, @Body() dto: AssignDevicesDto) {
    return this.adminFirmsService.assignDevices(id, dto);
  }
}
