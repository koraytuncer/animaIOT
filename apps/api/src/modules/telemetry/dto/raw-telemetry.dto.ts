import {
  IsBoolean,
  IsISO8601,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  registerDecorator,
  type ValidationOptions,
} from 'class-validator';
import { TELEMETRY_METRIC_RANGES as R } from '../telemetry.constants';
import { isTelemetryTimestampAcceptable } from '../utils/telemetry-range.util';

/**
 * Olcum zaman damgasi kabul penceresinde olmali: saati bozuk cihazin 2099 tarihli
 * olcumu "en son" okumayi kalici olarak kirletir; retention'dan eski olcum ise
 * yazilir yazilmaz TTL ile silinir.
 */
export function IsWithinTelemetryWindow(options?: ValidationOptions) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      name: 'isWithinTelemetryWindow',
      target: object.constructor,
      propertyName,
      options,
      validator: {
        validate(value: unknown) {
          return typeof value === 'string' && isTelemetryTimestampAcceptable(value);
        },
        defaultMessage() {
          return 'timestamp is outside the accepted window';
        },
      },
    });
  };
}

/**
 * Ham telemetri payload'u (MQTT + HTTP ortak). MQTT yolu controller'dan gecmedigi icin
 * elle validate edilir. Metrikler fiziksel sensor araliklarina sinirlidir — aralik disi
 * deger (or. bodyTemperature: 9999) gercek alarm/webhook uretmesin diye reddedilir.
 */
export class RawTelemetryDto {
  @IsNumber()
  @Min(R.batteryLevel.min)
  @Max(R.batteryLevel.max)
  batteryLevel: number;

  @IsNumber()
  @Min(R.animalActivity.min)
  @Max(R.animalActivity.max)
  animalActivity: number;

  @IsNumber()
  @Min(R.bodyTemperature.min)
  @Max(R.bodyTemperature.max)
  bodyTemperature: number;

  @IsNumber()
  @Min(R.heartRate.min)
  @Max(R.heartRate.max)
  heartRate: number;

  @IsNumber()
  @Min(R.bloodOxygenLevel.min)
  @Max(R.bloodOxygenLevel.max)
  bloodOxygenLevel: number;

  @IsNumber()
  @Min(R.ruminationActivity.min)
  @Max(R.ruminationActivity.max)
  ruminationActivity: number;

  @IsBoolean()
  coverOpen: boolean;

  /** RSSI (dBm) — opsiyonel, eski firmware bu alani olmadan da gecerli kalir. */
  @IsOptional()
  @IsNumber()
  @Min(R.signalStrength.min)
  @Max(R.signalStrength.max)
  signalStrength?: number;

  @IsString()
  @MaxLength(64)
  deviceCode: string;

  @IsString()
  @MaxLength(64)
  deviceIp: string;

  @IsString()
  @MaxLength(64)
  wifiVersion: string;

  @IsString()
  @MaxLength(64)
  ssid: string;

  @IsISO8601()
  @IsWithinTelemetryWindow()
  timestamp: string;
}

/**
 * MQTT payload'u — ham telemetri + cihaz sirri. MQTT_REQUIRE_DEVICE_AUTH acikken
 * (varsayilan) sir zorunludur; kontrol tuketicide yapilir. Sir asla saklanmaz/loglanmaz.
 */
export class MqttTelemetryDto extends RawTelemetryDto {
  @IsOptional()
  @IsString()
  @MaxLength(128)
  deviceSecret?: string;
}
