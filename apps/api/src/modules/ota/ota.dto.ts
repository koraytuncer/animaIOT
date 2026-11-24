import { IsBoolean, IsString, IsOptional, IsIn, MaxLength } from 'class-validator';
import { UPDATE_CHANNEL_VALUES, UpdateChannel } from '@repo/types';

/** Cihaz OTA polling istegi — POST /ota/check */
export class OtaCheckDto {
  @IsString()
  @MaxLength(64)
  deviceCode: string;

  @IsString()
  @MaxLength(128)
  deviceSecret: string;

  @IsString()
  @MaxLength(64)
  firmwareVersion: string;

  @IsOptional()
  @IsString()
  @MaxLength(64)
  hardwareType?: string;

  @IsOptional()
  @IsString()
  @MaxLength(64)
  bootloaderVersion?: string;

  @IsOptional()
  @IsIn(UPDATE_CHANNEL_VALUES)
  channel?: UpdateChannel;
}

export class OtaAckDto {
  @IsString()
  @MaxLength(64)
  deviceCode: string;

  @IsString()
  @MaxLength(128)
  deviceSecret: string;

  @IsString()
  @MaxLength(64)
  version: string;

  /**
   * Zorunlu ve gercek boolean. Onceden yalnizca @IsOptional idi ve `success !== false`
   * kullaniliyordu: "false" / 0 gonderen firmware BASARILI sayiliyor, cihazin
   * currentFirmwareVersion alani yanlis surumle eziliyordu.
   */
  @IsBoolean()
  success: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  errorMessage?: string;
}
