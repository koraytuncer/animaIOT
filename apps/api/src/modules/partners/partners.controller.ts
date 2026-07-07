import {
  Controller,
  Post,
  Get,
  Put,
  Body,
  Param,
  Request,
  UseGuards,
  Sse,
  type MessageEvent,
} from '@nestjs/common';
import type { Observable } from 'rxjs';
import { AccountType } from '@repo/types';
import { PartnersService } from './partners.service';
import { PartnerLoginDto, UpdatePartnerSettingsDto } from './partners.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { Public } from '../../common/decorators/public.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { ResponseMessage } from '../../common/decorators/response-message.decorator';
import { RawResponse } from '../../common/decorators/raw-response.decorator';
import { MESSAGES } from '../../common/messages';
import type { AuthenticatedRequest } from '../../common/types/auth.types';

@Controller('partners')
export class PartnersController {
  constructor(private readonly partnersService: PartnersService) {}

  // --- Public ---
  // Not: Partner self-registration kaldırıldı — partnerlar yalnızca admin tarafından oluşturulur.

  @Post('login')
  @Public()
  @ResponseMessage(MESSAGES.auth.success.login)
  login(@Body() dto: PartnerLoginDto) {
    return this.partnersService.login(dto);
  }

  // --- Company (giriş yapmış partner) ---

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @Roles(AccountType.Company)
  getMe(@Request() req: AuthenticatedRequest) {
    return this.partnersService.getMe(req.user.partnerId!);
  }

  @Put('me/settings')
  @UseGuards(JwtAuthGuard)
  @Roles(AccountType.Company)
  @ResponseMessage(MESSAGES.partners.success.settingsUpdated)
  updateSettings(
    @Request() req: AuthenticatedRequest,
    @Body() dto: UpdatePartnerSettingsDto,
  ) {
    return this.partnersService.updateSettings(req.user.partnerId!, dto);
  }

  @Get('devices')
  @UseGuards(JwtAuthGuard)
  @Roles(AccountType.Company)
  getDevices(@Request() req: AuthenticatedRequest) {
    return this.partnersService.getDevices(req.user.partnerId!);
  }

  @Get('devices/:id')
  @UseGuards(JwtAuthGuard)
  @Roles(AccountType.Company)
  getDeviceDetail(
    @Request() req: AuthenticatedRequest,
    @Param('id') id: string,
  ) {
    return this.partnersService.getDeviceDetail(req.user.partnerId!, id);
  }

  @Sse('devices/:id/telemetry/stream')
  @UseGuards(JwtAuthGuard)
  @Roles(AccountType.Company)
  @RawResponse()
  streamDeviceTelemetry(
    @Request() req: AuthenticatedRequest,
    @Param('id') id: string,
  ): Observable<MessageEvent> {
    return this.partnersService.streamDeviceTelemetry(req.user.partnerId!, id);
  }
}
