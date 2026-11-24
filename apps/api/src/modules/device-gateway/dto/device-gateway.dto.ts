import { IsString, IsOptional, MaxLength } from 'class-validator';
import { RawTelemetryDto } from '../../telemetry/dto/raw-telemetry.dto';

/** Cihaz ilk acilista (veya config degisiminde) calisma konfigurasyonu almak icin cagirir. */
export class DeviceBootstrapDto {
  @IsString()
  @MaxLength(64)
  deviceCode: string;

  @IsString()
  @MaxLength(128)
  deviceSecret: string;

  @IsOptional()
  @IsString()
  @MaxLength(64)
  firmwareVersion?: string;

  @IsOptional()
  @IsString()
  @MaxLength(64)
  hardwareType?: string;

  @IsOptional()
  @IsString()
  @MaxLength(64)
  bootloaderVersion?: string;
}

/** HTTP uzerinden telemetri gonderimi — deviceSecret zorunludur. */
export class HttpTelemetryDto extends RawTelemetryDto {
  @IsString()
  @MaxLength(128)
  deviceSecret: string;
}
