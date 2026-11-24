import { Controller, Get, Post, Put, Body, Param, Query, UseGuards } from '@nestjs/common';
import { PaginationQueryDto } from '../../../common/dto/pagination-query.dto';
import { AccountType, AuditAction } from '@repo/types';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { Roles } from '../../../common/decorators/roles.decorator';
import { ResponseMessage } from '../../../common/decorators/response-message.decorator';
import { CurrentAuditActor } from '../../../common/decorators/current-audit-actor.decorator';
import { MESSAGES } from '../../../common/messages';
import { ParseObjectIdPipe } from '../../../common/pipes/parse-object-id.pipe';
import { AdminPartnersService } from '../services/admin-partners.service';
import {
  AuditLogsService,
  type AuditActor,
} from '../../audit-logs/services/audit-logs.service';
import {
  CreatePartnerDto,
  UpdatePartnerDto,
  UpdatePartnerInfoDto,
  AssignDevicesDto,
} from '../dto/admin-partners.dto';

@Controller('admin/partners')
@UseGuards(JwtAuthGuard)
@Roles(AccountType.Admin)
export class AdminPartnersController {
  constructor(
    private readonly adminPartnersService: AdminPartnersService,
    private readonly auditLogs: AuditLogsService,
  ) {}

  @Get()
  listPartners(@Query() query: PaginationQueryDto) {
    return this.adminPartnersService.listPartners(query);
  }

  @Post()
  @ResponseMessage(MESSAGES.partners.success.created)
  createPartner(@Body() dto: CreatePartnerDto) {
    return this.adminPartnersService.createPartner(dto);
  }

  @Get(':id')
  getPartner(@Param('id', ParseObjectIdPipe) id: string) {
    return this.adminPartnersService.getPartner(id);
  }

  @Post(':id/approve')
  @ResponseMessage(MESSAGES.partners.success.approved)
  async approvePartner(
    @Param('id', ParseObjectIdPipe) id: string,
    @CurrentAuditActor() actor: AuditActor,
  ) {
    const partner = await this.adminPartnersService.approvePartner(id);
    await this.auditLogs.record({
      action: AuditAction.PartnerApproved,
      actor,
      targetEntity: 'partner',
      targetId: id,
      targetLabel: (partner as { name?: string })?.name,
    });
    return partner;
  }

  @Put(':id/info')
  @ResponseMessage(MESSAGES.partners.success.updated)
  updatePartnerInfo(@Param('id', ParseObjectIdPipe) id: string, @Body() dto: UpdatePartnerInfoDto) {
    return this.adminPartnersService.updatePartnerInfo(id, dto);
  }

  @Put(':id')
  @ResponseMessage(MESSAGES.partners.success.updated)
  updatePartner(@Param('id', ParseObjectIdPipe) id: string, @Body() dto: UpdatePartnerDto) {
    return this.adminPartnersService.updatePartner(id, dto);
  }

  @Post(':id/apikey')
  @ResponseMessage(MESSAGES.partners.success.apiKeyRegenerated)
  async regenerateApiKey(
    @Param('id', ParseObjectIdPipe) id: string,
    @CurrentAuditActor() actor: AuditActor,
  ) {
    const result = await this.adminPartnersService.regenerateApiKey(id);
    await this.auditLogs.record({
      action: AuditAction.ApiKeyRegenerated,
      actor,
      targetEntity: 'partner',
      targetId: id,
    });
    return result;
  }

  @Post(':id/assign-devices')
  @ResponseMessage(MESSAGES.partners.success.devicesAssigned)
  async assignDevices(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() dto: AssignDevicesDto,
    @CurrentAuditActor() actor: AuditActor,
  ) {
    const result = await this.adminPartnersService.assignDevices(id, dto);
    await this.auditLogs.record({
      action: AuditAction.DeviceAssigned,
      actor,
      targetEntity: 'partner',
      targetId: id,
      details: { deviceCount: dto.deviceIds?.length ?? 0 },
    });
    return result;
  }
}
