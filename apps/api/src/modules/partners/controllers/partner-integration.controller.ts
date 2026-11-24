import { Controller, Get, Param, Req, UseGuards } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { Public } from '../../../common/decorators/public.decorator';
import { ApiKeyGuard } from '../../../common/guards/api-key.guard';
import type { ApiKeyRequest } from '../../../common/guards/api-key.guard';
import { ParseObjectIdPipe } from '../../../common/pipes/parse-object-id.pipe';
import { AlarmsService } from '../../alarms/services/alarms.service';
import { PartnersService } from '../partners.service';

/**
 * Partner entegrasyon API'si (pull) — partnerin surü yönetim yazilimi `x-api-key`
 * ile cihaz/telemetri/alarm verisini çeker. Webhook (push) ile ayni veri, bu sefer
 * partner tarafinin istedigi anda sorgulayabilecegi sekilde. Yeni is mantigi yok;
 * mevcut partner-scoped servis metodlari aynen çagrilir.
 */
@Controller('v1')
@Public()
@UseGuards(ApiKeyGuard)
@Throttle({ default: { limit: 120, ttl: 60_000 } })
export class PartnerIntegrationController {
  constructor(
    private readonly partnersService: PartnersService,
    private readonly alarmsService: AlarmsService,
  ) {}

  /** Partnere atanmis cihazlar. */
  @Get('devices')
  getDevices(@Req() req: ApiKeyRequest) {
    return this.partnersService.getDevices(req.partner.id);
  }

  /** Cihaz detayi + son telemetri + geçmis (sahiplik dogrulanir). */
  @Get('devices/:id')
  getDeviceDetail(@Req() req: ApiKeyRequest, @Param('id', ParseObjectIdPipe) id: string) {
    return this.partnersService.getDeviceDetail(req.partner.id, id);
  }

  /** Partnere ait alarmlar. */
  @Get('alarms')
  getAlarms(@Req() req: ApiKeyRequest) {
    return this.alarmsService.findForPartner(req.partner.id);
  }
}
