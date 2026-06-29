import {
  IsString,
  IsOptional,
  IsInt,
  IsArray,
  IsMongoId,
  Min,
  Max,
  ValidateNested,
  IsIn,
} from 'class-validator';
import { Type } from 'class-transformer';
import {
  UPDATE_CHANNEL_VALUES,
  type UpdateChannel,
} from '../schemas/firmware-version.constants';
import {
  ROLLOUT_TARGET_TYPE_VALUES,
  ROLLOUT_SCHEDULE_TYPE_VALUES,
  type RolloutTargetType,
  type RolloutScheduleType,
} from '../schemas/firmware-rollout.constants';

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
