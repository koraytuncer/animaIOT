import {
  IsString,
  IsOptional,
  IsMongoId,
  IsIn,
  IsBoolean,
  IsInt,
  IsArray,
  IsObject,
  Min,
} from 'class-validator';
import {
  DeviceStatus,
  DEVICE_STATUS_VALUES,
  DeviceProtocol,
  DEVICE_PROTOCOL_VALUES,
  DeviceTargetType,
  DEVICE_TARGET_TYPE_VALUES,
  FirmwareMode,
  FIRMWARE_MODE_VALUES,
  UpdatePolicy,
  UPDATE_POLICY_VALUES,
  UpdateChannel,
  UPDATE_CHANNEL_VALUES,
  ConfigApplyMode,
  CONFIG_APPLY_MODE_VALUES,
  UnassignReason,
  UNASSIGN_REASON_VALUES,
} from '@repo/types';
import { MESSAGES } from '../../../common/messages';

export class AdminCreateDeviceDto {
  @IsString()
  deviceCode: string;

  @IsOptional()
  @IsString()
  hardwareId?: string;

  @IsOptional()
  @IsMongoId({ message: MESSAGES.common.invalidId })
  assignedToPartnerId?: string;

  @IsOptional()
  @IsIn(DEVICE_STATUS_VALUES)
  status?: DeviceStatus;

  @IsOptional()
  @IsString()
  hardwareType?: string;

  @IsOptional()
  @IsString()
  targetEndpoint?: string;
}

export class AdminBulkCreateDeviceDto {
  @IsString()
  prefix: string;

  @IsString()
  batchCode: string;

  @IsInt()
  @Min(1)
  count: number;

  @IsOptional()
  @IsMongoId({ message: MESSAGES.common.invalidId })
  assignedToPartnerId?: string;

  @IsOptional()
  @IsString()
  hardwareType?: string;

  @IsOptional()
  @IsString()
  targetEndpoint?: string;
}

export class AdminUpdateDeviceDto {
  @IsOptional()
  @IsString()
  deviceCode?: string;

  @IsOptional()
  @IsString()
  hardwareId?: string;

  @IsOptional()
  @IsString()
  hardwareType?: string;

  @IsOptional()
  @IsString()
  firmwareVersion?: string;

  @IsOptional()
  @IsString()
  currentFirmwareVersion?: string;

  @IsOptional()
  @IsMongoId({ message: MESSAGES.common.invalidId })
  currentFirmwareId?: string;

  @IsOptional()
  @IsIn(DEVICE_STATUS_VALUES)
  status?: DeviceStatus;

  @IsOptional()
  @IsMongoId({ message: MESSAGES.common.invalidId })
  assignedToPartnerId?: string;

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
  @IsIn(UPDATE_POLICY_VALUES)
  updatePolicy?: UpdatePolicy;

  @IsOptional()
  @IsIn(FIRMWARE_MODE_VALUES)
  firmwareMode?: FirmwareMode;

  @IsOptional()
  @IsBoolean()
  otaEnabled?: boolean;

  @IsOptional()
  @IsIn(UPDATE_CHANNEL_VALUES)
  updateChannel?: UpdateChannel;

  @IsOptional()
  @IsInt()
  @Min(60)
  intervalSec?: number;

  @IsOptional()
  @IsObject()
  lora?: Record<string, unknown>;

  @IsOptional()
  @IsObject()
  mqtt?: Record<string, unknown>;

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

export class FirmwareUpdateDto {
  @IsString()
  firmwareVersion: string;
}

export class UnassignDeviceDto {
  @IsOptional()
  @IsIn(UNASSIGN_REASON_VALUES)
  reason?: UnassignReason;
}

export class DeviceConfigDto {
  @IsOptional()
  @IsIn(CONFIG_APPLY_MODE_VALUES)
  applyMode?: ConfigApplyMode;

  @IsOptional()
  @IsMongoId({ message: MESSAGES.common.invalidId })
  configProfileId?: string | null;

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
  @IsIn(UPDATE_POLICY_VALUES)
  updatePolicy?: UpdatePolicy;

  @IsOptional()
  @IsIn(FIRMWARE_MODE_VALUES)
  firmwareMode?: FirmwareMode;

  @IsOptional()
  @IsBoolean()
  otaEnabled?: boolean;

  @IsOptional()
  @IsIn(UPDATE_CHANNEL_VALUES)
  updateChannel?: UpdateChannel;

  @IsOptional()
  @IsInt()
  @Min(60)
  intervalSec?: number;

  @IsOptional()
  @IsObject()
  lora?: Record<string, unknown>;

  @IsOptional()
  @IsObject()
  mqtt?: Record<string, unknown>;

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

export class BulkDeleteDeviceDto {
  @IsArray()
  @IsMongoId({ each: true, message: MESSAGES.common.invalidId })
  deviceIds: string[];
}

export class BulkDeviceConfigDto {
  @IsArray()
  @IsMongoId({ each: true, message: MESSAGES.common.invalidId })
  deviceIds: string[];

  @IsOptional()
  @IsIn(CONFIG_APPLY_MODE_VALUES)
  applyMode?: ConfigApplyMode;

  @IsOptional()
  @IsMongoId({ message: MESSAGES.common.invalidId })
  configProfileId?: string | null;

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
  @IsIn(UPDATE_POLICY_VALUES)
  updatePolicy?: UpdatePolicy;

  @IsOptional()
  @IsIn(FIRMWARE_MODE_VALUES)
  firmwareMode?: FirmwareMode;

  @IsOptional()
  @IsBoolean()
  otaEnabled?: boolean;

  @IsOptional()
  @IsIn(UPDATE_CHANNEL_VALUES)
  updateChannel?: UpdateChannel;

  @IsOptional()
  @IsInt()
  @Min(60)
  intervalSec?: number;

  @IsOptional()
  @IsObject()
  lora?: Record<string, unknown>;

  @IsOptional()
  @IsObject()
  mqtt?: Record<string, unknown>;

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
