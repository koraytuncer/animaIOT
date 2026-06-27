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
  Min,
  Max,
  MinLength,
  IsUrl,
} from 'class-validator';
import {
  ADMIN_ROLE_VALUES,
  AdminRole,
  DEVICE_PROTOCOL_VALUES,
  DEVICE_TARGET_TYPE_VALUES,
  FIRMWARE_MODE_VALUES,
  DeviceProtocol,
  DeviceTargetType,
  FirmwareMode,
} from '@repo/types';

// --- Firmware ---

export class FirmwareUploadDto {
  @IsString()
  version: string;

  @IsString()
  hardwareType: string;

  @IsOptional()
  @IsString()
  description?: string;
}

export class FirmwareRolloutDto {
  @IsString()
  firmwareId: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  targetFirmIds?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  targetDeviceIds?: string[];

  @IsOptional()
  @IsString()
  scheduledAt?: string;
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

  @IsIn(FIRMWARE_MODE_VALUES)
  firmwareMode: FirmwareMode;

  @IsBoolean()
  otaEnabled: boolean;

  @IsOptional()
  @IsObject()
  lora?: {
    gateway?: string;
    frequency?: number;
    spreadingFactor?: number;
  };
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
  @IsIn(FIRMWARE_MODE_VALUES)
  firmwareMode?: FirmwareMode;

  @IsOptional()
  @IsBoolean()
  otaEnabled?: boolean;

  @IsOptional()
  @IsObject()
  lora?: {
    gateway?: string;
    frequency?: number;
    spreadingFactor?: number;
  };
}


