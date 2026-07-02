import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { Public } from '../../common/decorators/public.decorator';
import { DeviceAuthService } from '../devices/services/device-auth.service';
import { DeviceRuntimeConfigService } from '../devices/services/device-runtime-config.service';
import { TelemetryService } from '../telemetry/telemetry.service';
import { DeviceBootstrapDto, HttpTelemetryDto } from './dto/device-gateway.dto';

/**
 * Gercek cihaz sozlesmesi — bu modul disinda API'de cihaza ozel baska bir giris noktasi yoktur
 * (OTA modulu haric). Simulator de sadece burayi ve /ota/* konusur; gercek firmware geldiginde
 * ayni sozlesmeyi konusarak calisir.
 */
@Controller('device-gateway')
@Public()
@Throttle({ default: { limit: 600, ttl: 60_000 } })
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

  /** HTTP telemetri ingest — MQTT yolunun aksine deviceSecret ile dogrulanir. */
  @Post('telemetry')
  @HttpCode(200)
  async telemetry(@Body() dto: HttpTelemetryDto) {
    const device = await this.deviceAuth.authenticate(dto.deviceCode, dto.deviceSecret);
    await this.deviceAuth.syncReportedState(device, {});
    await this.telemetryService.save(device._id, dto);
    const { configHash } = await this.runtimeConfig.getEffectiveConfig(device);
    return { ok: true, configHash };
  }
}
