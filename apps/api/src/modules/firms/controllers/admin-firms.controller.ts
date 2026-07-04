import { Controller, Get, Post, Put, Body, Param, UseGuards } from '@nestjs/common';
import { AccountType, AuditAction } from '@repo/types';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { Roles } from '../../../common/decorators/roles.decorator';
import { ResponseMessage } from '../../../common/decorators/response-message.decorator';
import { CurrentAuditActor } from '../../../common/decorators/current-audit-actor.decorator';
import { MESSAGES } from '../../../common/messages';
import { AdminFirmsService } from '../services/admin-firms.service';
import {
  AuditLogsService,
  type AuditActor,
} from '../../audit-logs/services/audit-logs.service';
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
  constructor(
    private readonly adminFirmsService: AdminFirmsService,
    private readonly auditLogs: AuditLogsService,
  ) {}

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
  async approveFirm(
    @Param('id') id: string,
    @CurrentAuditActor() actor: AuditActor,
  ) {
    const firma = await this.adminFirmsService.approveFirm(id);
    await this.auditLogs.record({
      action: AuditAction.FirmApproved,
      actor,
      targetEntity: 'firma',
      targetId: id,
      targetLabel: (firma as { name?: string })?.name,
    });
    return firma;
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
  async regenerateApiKey(
    @Param('id') id: string,
    @CurrentAuditActor() actor: AuditActor,
  ) {
    const result = await this.adminFirmsService.regenerateApiKey(id);
    await this.auditLogs.record({
      action: AuditAction.ApiKeyRegenerated,
      actor,
      targetEntity: 'firma',
      targetId: id,
    });
    return result;
  }

  @Post(':id/assign-devices')
  @ResponseMessage(MESSAGES.firms.success.devicesAssigned)
  async assignDevices(
    @Param('id') id: string,
    @Body() dto: AssignDevicesDto,
    @CurrentAuditActor() actor: AuditActor,
  ) {
    const result = await this.adminFirmsService.assignDevices(id, dto);
    await this.auditLogs.record({
      action: AuditAction.DeviceAssigned,
      actor,
      targetEntity: 'firma',
      targetId: id,
      details: { deviceCount: dto.deviceIds?.length ?? 0 },
    });
    return result;
  }
}
