import { IsString, IsOptional, IsEnum, IsMongoId, MaxLength } from 'class-validator';
import { DeviceStatus } from '../device.schema';
import { MESSAGES } from '../../../common/messages';

export class CreateDeviceDto {
  @IsMongoId({ message: MESSAGES.common.invalidId })
  farmId: string;

  @IsString()
  @MaxLength(64)
  deviceCode: string;

  @IsOptional()
  @IsString()
  @MaxLength(32)
  firmwareVersion?: string;

  @IsOptional()
  @IsEnum(DeviceStatus)
  status?: DeviceStatus;
}

/** Mevcut envanter cihazini ciftlige baglar (cihaz kodu + aktivasyon kodu). */
export class ClaimDeviceDto {
  @IsMongoId({ message: MESSAGES.common.invalidId })
  farmId: string;

  @IsString()
  @MaxLength(64)
  deviceCode: string;

  @IsString()
  @MaxLength(32)
  pairingCode: string;
}

export class UpdateDeviceDto {
  @IsOptional()
  @IsMongoId({ message: MESSAGES.common.invalidId })
  farmId?: string;

  @IsOptional()
  @IsString()
  @MaxLength(32)
  firmwareVersion?: string;

  // Not: `status` bilerek yok — online/offline durumu yalnizca cihazin kendi
  // check-in'i ve izleme servisi tarafindan belirlenir, kullanici tarafindan degil.
}
