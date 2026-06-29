import {
  IsString,
  IsOptional,
  IsBoolean,
  IsInt,
  IsArray,
  IsObject,
  IsEmail,
  IsIn,
  IsNumber,
  IsMongoId,
  Min,
  Max,
  MinLength,
  IsUrl,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import {
  ADMIN_ROLE_VALUES,
  AdminRole,
  DEVICE_PROTOCOL_VALUES,
  DEVICE_TARGET_TYPE_VALUES,
  UPDATE_CHANNEL_VALUES,
  UpdateChannel,
  ROLLOUT_TARGET_TYPE_VALUES,
  RolloutTargetType,
  ROLLOUT_SCHEDULE_TYPE_VALUES,
  RolloutScheduleType,
  DeviceProtocol,
  DeviceTargetType,
} from '@repo/types';

// --- Firmware ---

export class FirmwareUploadDto {
  @IsString()
  version: string;

  @IsString()
  hardwareType: string;

  @IsOptional()
  @IsString()
  releaseNote?: string;

  /** @deprecated releaseNote kullanin */
  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsIn(UPDATE_CHANNEL_VALUES)
  channel?: UpdateChannel;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  supportedHardware?: string[];

  @IsOptional()
  @IsString()
  minimumBootloader?: string;
}

export class RolloutTargetDto {
  @IsOptional()
  @IsArray()
  @IsMongoId({ each: true })
  deviceIds?: string[];

  @IsOptional()
  @IsArray()
  @IsMongoId({ each: true })
  firmIds?: string[];

  @IsOptional()
  @IsString()
  hardwareType?: string;

  @IsOptional()
  @IsMongoId()
  configProfileId?: string;

  @IsOptional()
  @IsMongoId()
  deviceGroupId?: string;
}

export class FirmwareRolloutDto {
  @IsString()
  firmwareId: string;

  @IsOptional()
  @IsIn(ROLLOUT_TARGET_TYPE_VALUES)
  targetType?: RolloutTargetType;

  @IsOptional()
  @ValidateNested()
  @Type(() => RolloutTargetDto)
  target?: RolloutTargetDto;

  /** @deprecated target.firmIds kullanin */
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  targetFirmIds?: string[];

  /** @deprecated target.deviceIds kullanin */
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  targetDeviceIds?: string[];

  @IsOptional()
  @IsIn(ROLLOUT_SCHEDULE_TYPE_VALUES)
  scheduleType?: RolloutScheduleType;

  @IsOptional()
  @IsString()
  scheduledAt?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(100)
  percentage?: number;

  @IsOptional()
  @IsMongoId()
  rollbackFirmwareId?: string;

  @IsOptional()
  @IsMongoId()
  createdBy?: string;
}

// --- Admin Users ---

export class CreateAdminUserDto {
  @IsString()
  firstName: string;

  @IsString()
  lastName: string;

  @IsEmail()
  email: string;

  @IsOptional()
  @IsString()
  phone?: string;

  @IsIn(ADMIN_ROLE_VALUES)
  role: AdminRole;

  @IsString()
  @MinLength(8)
  password: string;
}

export class UpdateAdminUserDto {
  @IsOptional()
  @IsString()
  firstName?: string;

  @IsOptional()
  @IsString()
  lastName?: string;

  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsString()
  phone?: string;

  @IsOptional()
  @IsIn(ADMIN_ROLE_VALUES)
  role?: AdminRole;
}

// --- Webhooks ---

export class CreateWebhookDto {
  @IsString()
  name: string;

  @IsUrl()
  url: string;

  @IsArray()
  @IsString({ each: true })
  events: string[];

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class UpdateWebhookDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsUrl()
  url?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  events?: string[];

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

// --- System Settings ---

export class UpdateSystemSettingsDto {
  @IsOptional()
  @IsObject()
  alarmThresholds?: {
    temperatureMin: number;
    temperatureMax: number;
    humidityMin: number;
    humidityMax: number;
    batteryMin: number;
  };

  @IsOptional()
  @IsInt()
  @Min(1)
  maxDevicesPerFirm?: number;

  @IsOptional()
  @IsInt()
  @Min(5)
  sessionTimeoutMinutes?: number;
}

export class UpdateSmtpSettingsDto {
  @IsString()
  host: string;

  @IsInt()
  @Min(1)
  @Max(65535)
  port: number;

  @IsBoolean()
  secure: boolean;

  @IsString()
  user: string;

  @IsOptional()
  @IsString()
  password?: string;

  @IsEmail()
  fromAddress: string;

  @IsString()
  fromName: string;
}

// --- Gateways ---

export class CreateGatewayDto {
  @IsString()
  gatewayCode: string;

  @IsString()
  name: string;

  @IsNumber()
  @Min(1)
  frequency: number;

  @IsOptional()
  @IsObject()
  location?: { lat: number; lng: number; address?: string };
}

export class UpdateGatewayDto {
  @IsOptional()
  @IsString()
  gatewayCode?: string;

  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsNumber()
  @Min(1)
  frequency?: number;

  @IsOptional()
  @IsObject()
  location?: { lat: number; lng: number; address?: string };
}

// --- Config Profiles ---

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


