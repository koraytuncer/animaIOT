import { IsString, IsOptional, IsInt, IsObject, IsIn, Min } from 'class-validator';
import {
  DEVICE_PROTOCOL_VALUES,
  DEVICE_TARGET_TYPE_VALUES,
  DeviceProtocol,
  DeviceTargetType,
} from '@repo/types';

export class CreateConfigProfileDto {
  @IsString()
  profileName: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsIn(DEVICE_PROTOCOL_VALUES)
  protocol: DeviceProtocol;

  @IsIn(DEVICE_TARGET_TYPE_VALUES)
  targetType: DeviceTargetType;

  @IsOptional()
  @IsString()
  targetEndpoint?: string;

  @IsInt()
  @Min(60)
  intervalSec: number;

  @IsOptional()
  @IsObject()
  lora?: {
    gateway?: string;
    frequency?: number;
    spreadingFactor?: number;
  };

  @IsOptional()
  @IsObject()
  mqtt?: {
    host?: string;
    port?: number;
    topic?: string;
    username?: string;
    password?: string;
    qos?: number;
  };

  @IsOptional()
  @IsObject()
  payload?: Record<string, unknown>;

  @IsOptional()
  @IsInt()
  @Min(0)
  retry?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  timeoutSec?: number;
}

export class UpdateConfigProfileDto {
  @IsOptional()
  @IsString()
  profileName?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsIn(DEVICE_PROTOCOL_VALUES)
  protocol?: DeviceProtocol;

  @IsOptional()
  @IsIn(DEVICE_TARGET_TYPE_VALUES)
  targetType?: DeviceTargetType;

  @IsOptional()
  @IsString()
  targetEndpoint?: string;

  @IsOptional()
  @IsInt()
  @Min(60)
  intervalSec?: number;

  @IsOptional()
  @IsObject()
  lora?: {
    gateway?: string;
    frequency?: number;
    spreadingFactor?: number;
  };

  @IsOptional()
  @IsObject()
  mqtt?: {
    host?: string;
    port?: number;
    topic?: string;
    username?: string;
    password?: string;
    qos?: number;
  };

  @IsOptional()
  @IsObject()
  payload?: Record<string, unknown>;

  @IsOptional()
  @IsInt()
  @Min(0)
  retry?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  timeoutSec?: number;
}
