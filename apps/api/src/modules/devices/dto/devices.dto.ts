import { IsString, IsOptional, IsEnum, IsMongoId } from 'class-validator';
import { DeviceStatus } from '../device.schema';
import { MESSAGES } from '../../../common/messages';

export class CreateDeviceDto {
  @IsMongoId({ message: MESSAGES.common.invalidId })
  farmId: string;

  @IsString()
  deviceCode: string;

  @IsOptional()
  @IsString()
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
  deviceCode: string;

  @IsString()
  pairingCode: string;
}

export class UpdateDeviceDto {
  @IsOptional()
  @IsMongoId({ message: MESSAGES.common.invalidId })
  farmId?: string;

  @IsOptional()
  @IsString()
  firmwareVersion?: string;

  @IsOptional()
  @IsEnum(DeviceStatus)
  status?: DeviceStatus;
}
