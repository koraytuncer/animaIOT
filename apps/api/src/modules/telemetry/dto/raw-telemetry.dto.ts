import { IsBoolean, IsISO8601, IsNumber, IsOptional, IsString } from 'class-validator';

/** MQTT uzerinden gelen ham telemetri payload'u — controller'dan gecmedigi icin elle validate edilir. */
export class RawTelemetryDto {
  @IsNumber()
  batteryLevel: number;

  @IsNumber()
  animalActivity: number;

  @IsNumber()
  bodyTemperature: number;

  @IsNumber()
  heartRate: number;

  @IsNumber()
  bloodOxygenLevel: number;

  @IsNumber()
  ruminationActivity: number;

  @IsBoolean()
  coverOpen: boolean;

  /** RSSI (dBm) — opsiyonel, eski firmware bu alani olmadan da gecerli kalir. */
  @IsOptional()
  @IsNumber()
  signalStrength?: number;

  @IsString()
  deviceCode: string;

  @IsString()
  deviceIp: string;

  @IsString()
  wifiVersion: string;

  @IsString()
  ssid: string;

  @IsISO8601()
  timestamp: string;
}
