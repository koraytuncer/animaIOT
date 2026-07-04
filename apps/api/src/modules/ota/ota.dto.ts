import { IsString, IsOptional, IsIn } from 'class-validator';
import { UPDATE_CHANNEL_VALUES, UpdateChannel } from '@repo/types';

/** Cihaz OTA polling istegi — POST /ota/check */
export class OtaCheckDto {
  @IsString()
  deviceCode: string;

  @IsString()
  deviceSecret: string;

  @IsString()
  firmwareVersion: string;

  @IsOptional()
  @IsString()
  hardwareType?: string;

  @IsOptional()
  @IsString()
  bootloaderVersion?: string;

  @IsOptional()
  @IsIn(UPDATE_CHANNEL_VALUES)
  channel?: UpdateChannel;
}

export class OtaAckDto {
  @IsString()
  deviceCode: string;

  @IsString()
  deviceSecret: string;

  @IsString()
  version: string;

  @IsOptional()
  success?: boolean;

  @IsOptional()
  @IsString()
  errorMessage?: string;
}
