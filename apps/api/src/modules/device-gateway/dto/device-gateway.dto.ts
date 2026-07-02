import { IsString, IsOptional } from 'class-validator';
import { RawTelemetryDto } from '../../telemetry/dto/raw-telemetry.dto';

/** Cihaz ilk acilista (veya config degisiminde) calisma konfigurasyonu almak icin cagirir. */
export class DeviceBootstrapDto {
  @IsString()
  deviceCode: string;

  @IsString()
  deviceSecret: string;

  @IsOptional()
  @IsString()
  firmwareVersion?: string;

  @IsOptional()
  @IsString()
  hardwareType?: string;

  @IsOptional()
  @IsString()
  bootloaderVersion?: string;
}

/** HTTP uzerinden telemetri gonderimi — MQTT'nin aksine deviceSecret ile dogrulanir. */
export class HttpTelemetryDto extends RawTelemetryDto {
  @IsString()
  deviceSecret: string;
}
