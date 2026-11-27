import { Controller, Get, Put, Post, Body, UseGuards } from '@nestjs/common';
import { I18nLang } from 'nestjs-i18n';
import { AccountType, AuditAction } from '@repo/types';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { Roles } from '../../../common/decorators/roles.decorator';
import { ResponseMessage } from '../../../common/decorators/response-message.decorator';
import { CurrentAuditActor } from '../../../common/decorators/current-audit-actor.decorator';
import { MESSAGES } from '../../../common/messages';
import { SystemSettingsService } from '../services/system-settings.service';
import {
  AuditLogsService,
  type AuditActor,
} from '../../audit-logs/services/audit-logs.service';
import { UpdateSystemSettingsDto, UpdateSmtpSettingsDto } from '../dto/system-settings.dto';

@Controller('admin/settings')
@UseGuards(JwtAuthGuard)
@Roles(AccountType.Admin)
export class AdminSettingsController {
  constructor(
    private readonly systemSettingsService: SystemSettingsService,
    private readonly auditLogs: AuditLogsService,
  ) {}

  @Get()
  getSettings() {
    return this.systemSettingsService.getSettings();
  }

  @Put()
  @ResponseMessage(MESSAGES.admin.settings.success.updated)
  async updateSettings(
    @Body() dto: UpdateSystemSettingsDto,
    @CurrentAuditActor() actor: AuditActor,
  ) {
    const result = await this.systemSettingsService.updateSettings(dto);
    await this.auditLogs.record({
      action: AuditAction.SettingsChanged,
      actor,
      targetEntity: 'system-settings',
      targetId: 'system',
      details: { ...dto },
    });
    return result;
  }

  @Get('smtp')
  getSmtp() {
    return this.systemSettingsService.getSmtp();
  }

  @Put('smtp')
  @ResponseMessage(MESSAGES.admin.settings.success.smtpUpdated)
  async updateSmtp(
    @Body() dto: UpdateSmtpSettingsDto,
    @CurrentAuditActor() actor: AuditActor,
  ) {
    const result = await this.systemSettingsService.updateSmtp(dto);
    // Not: parola gibi hassas alanlar detaya yazilmaz
    await this.auditLogs.record({
      action: AuditAction.SettingsChanged,
      actor,
      targetEntity: 'smtp-settings',
      targetId: 'smtp',
    });
    return result;
  }

  /** Kayıtlı SMTP ayarlarıyla, isteği yapan adminin e-posta adresine test maili gönderir. */
  @Post('smtp/test')
  @ResponseMessage(MESSAGES.admin.settings.success.smtpTested)
  testSmtp(@CurrentAuditActor() actor: AuditActor, @I18nLang() lang: string) {
    return this.systemSettingsService.testSmtp(actor.email, lang);
  }
}
