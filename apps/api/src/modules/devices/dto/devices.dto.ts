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
