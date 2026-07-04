import { Controller, Get, Param, Req, UseGuards } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { Public } from '../../../common/decorators/public.decorator';
import { ApiKeyGuard } from '../../../common/guards/api-key.guard';
import type { ApiKeyRequest } from '../../../common/guards/api-key.guard';
import { AlarmsService } from '../../alarms/services/alarms.service';
import { FirmsService } from '../firms.service';

/**
 * Firma entegrasyon API'si (pull) — firmanin surü yönetim yazilimi `x-api-key`
 * ile cihaz/telemetri/alarm verisini çeker. Webhook (push) ile ayni veri, bu sefer
 * firma tarafinin istedigi anda sorgulayabilecegi sekilde. Yeni is mantigi yok;
 * mevcut firma-scoped servis metodlari aynen çagrilir.
 */
@Controller('v1')
@Public()
@UseGuards(ApiKeyGuard)
@Throttle({ default: { limit: 120, ttl: 60_000 } })
export class FirmaIntegrationController {
  constructor(
    private readonly firmsService: FirmsService,
    private readonly alarmsService: AlarmsService,
  ) {}

  /** Firmaya atanmis cihazlar. */
  @Get('devices')
  getDevices(@Req() req: ApiKeyRequest) {
    return this.firmsService.getDevices(req.firma.id);
  }

  /** Cihaz detayi + son telemetri + geçmis (sahiplik dogrulanir). */
  @Get('devices/:id')
  getDeviceDetail(@Req() req: ApiKeyRequest, @Param('id') id: string) {
    return this.firmsService.getDeviceDetail(req.firma.id, id);
  }

  /** Firmaya ait alarmlar. */
  @Get('alarms')
  getAlarms(@Req() req: ApiKeyRequest) {
    return this.alarmsService.findForFirm(req.firma.id);
  }
}
