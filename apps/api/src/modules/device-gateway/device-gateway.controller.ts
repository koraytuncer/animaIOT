import { Body, Controller, HttpCode, Post, UseGuards } from '@nestjs/common';
import { SkipThrottle } from '@nestjs/throttler';
import { Public } from '../../common/decorators/public.decorator';
import { DeviceAuthService } from '../devices/services/device-auth.service';
import { DeviceRuntimeConfigService } from '../devices/services/device-runtime-config.service';
import { TelemetryService } from '../telemetry/telemetry.service';
import { DeviceBootstrapDto, HttpTelemetryDto } from './dto/device-gateway.dto';
import { DeviceRateLimitGuard } from './guards/device-rate-limit.guard';

/**
 * Gercek cihaz sozlesmesi — bu modul disinda API'de cihaza ozel baska bir giris noktasi yoktur
 * (OTA modulu haric). Simulator de sadece burayi ve /ota/* konusur; gercek firmware geldiginde
 * ayni sozlesmeyi konusarak calisir.
 *
 * Hiz siniri IP degil cihaz basinadir (DeviceRateLimitGuard); global IP siniri atlanir.
 */
@Controller('device-gateway')
@Public()
@SkipThrottle()
@UseGuards(DeviceRateLimitGuard)
export class DeviceGatewayController {
  constructor(
    private readonly deviceAuth: DeviceAuthService,
    private readonly runtimeConfig: DeviceRuntimeConfigService,
    private readonly telemetryService: TelemetryService,
  ) {}

  /** Cihaz ilk acilista (veya configHash uyusmazliginda) efektif calisma konfigurasyonunu ceker. */
  @Post('bootstrap')
  async bootstrap(@Body() dto: DeviceBootstrapDto) {
    const device = await this.deviceAuth.authenticate(dto.deviceCode, dto.deviceSecret);
    await this.deviceAuth.syncReportedState(device, dto);
    return this.runtimeConfig.getEffectiveConfig(device);
  }

  /**
   * HTTP telemetri ingest — deviceSecret ile dogrulanir. Idempotent: ayni zaman damgali
   * okuma tekrar gonderilirse (kayip yanit sonrasi retry) ikinci kez yazilmaz, `duplicate: true` doner.
   */
  @Post('telemetry')
  @HttpCode(200)
  async telemetry(@Body() dto: HttpTelemetryDto) {
    const device = await this.deviceAuth.authenticate(dto.deviceCode, dto.deviceSecret);
    await this.deviceAuth.syncReportedState(device, {});
    // Cihaz dokumani save'e verilir — alarm degerlendirmesi cihazi yeniden okumaz
    const saved = await this.telemetryService.save(device, dto);
    const { configHash } = await this.runtimeConfig.getEffectiveConfig(device);
    return { ok: true, configHash, ...(saved ? {} : { duplicate: true }) };
  }
}
