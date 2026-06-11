import { IsString, IsOptional, IsEnum } from 'class-validator';
import { DeviceStatus } from './device.schema';

export class CreateDeviceDto {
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
  @IsString()
  firmwareVersion?: string;

  @IsOptional()
  @IsEnum(DeviceStatus)
  status?: DeviceStatus;
}
