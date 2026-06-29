import { Controller, Get, Put, Post, Body, UseGuards } from '@nestjs/common';
import { AccountType } from '@repo/types';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../../common/guards/roles.guard';
import { Roles } from '../../../common/decorators/roles.decorator';
import { ResponseMessage } from '../../../common/decorators/response-message.decorator';
import { MESSAGES } from '../../../common/messages';
import { SystemSettingsService } from '../services/system-settings.service';
import { UpdateSystemSettingsDto, UpdateSmtpSettingsDto } from '../dto/system-settings.dto';

@Controller('admin/settings')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(AccountType.Admin)
export class AdminSettingsController {
  constructor(private readonly systemSettingsService: SystemSettingsService) {}

  @Get()
  getSettings() {
    return this.systemSettingsService.getSettings();
  }

  @Put()
  @ResponseMessage(MESSAGES.admin.settings.success.updated)
  updateSettings(@Body() dto: UpdateSystemSettingsDto) {
    return this.systemSettingsService.updateSettings(dto);
  }

  @Get('smtp')
  getSmtp() {
    return this.systemSettingsService.getSmtp();
  }

  @Put('smtp')
  @ResponseMessage(MESSAGES.admin.settings.success.smtpUpdated)
  updateSmtp(@Body() dto: UpdateSmtpSettingsDto) {
    return this.systemSettingsService.updateSmtp(dto);
  }

  @Post('smtp/test')
  @ResponseMessage(MESSAGES.admin.settings.success.smtpTested)
  testSmtp() {
    return this.systemSettingsService.testSmtp();
  }
}
