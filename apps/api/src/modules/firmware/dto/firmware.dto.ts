import {
  IsString,
  IsOptional,
  IsInt,
  IsArray,
  IsBoolean,
  IsMongoId,
  Min,
  Max,
  ValidateNested,
  IsIn,
  IsISO8601,
  Matches,
  MaxLength,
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
  @MaxLength(64)
  version: string;

  @IsString()
  @MaxLength(64)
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

  /**
   * Opsiyonel: dosyanin beklenen SHA-256 ozeti (64 hex). Verilirse sunucunun hesapladigi
   * ozetle karsilastirilir; uyusmazsa yukleme reddedilir.
   */
  @IsOptional()
  @Matches(/^[a-fA-F0-9]{64}$/)
  expectedSha256?: string;
}

export class RolloutTargetDto {
  @IsOptional()
  @IsArray()
  @IsMongoId({ each: true })
  deviceIds?: string[];

  @IsOptional()
  @IsArray()
  @IsMongoId({ each: true })
  partnerIds?: string[];

  @IsOptional()
  @IsString()
  hardwareType?: string;

  @IsOptional()
  @IsMongoId()
  configProfileId?: string;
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

  /** @deprecated target.partnerIds kullanin */
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  targetPartnerIds?: string[];

  /** @deprecated target.deviceIds kullanin */
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  targetDeviceIds?: string[];

  @IsOptional()
  @IsIn(ROLLOUT_SCHEDULE_TYPE_VALUES)
  scheduleType?: RolloutScheduleType;

  @IsOptional()
  @IsISO8601()
  scheduledAt?: string;

  /**
   * Kademeli (staged) rollout yuzdesi. Uygun cihazlarin deterministik bir alt kumesi
   * secilir; ayni firmware icin daha yuksek yuzdeyle acilan rollout oncekini kapsar.
   */
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(100)
  percentage?: number;

  /**
   * Otomatik durdurma esigi (%): tamamlanan guncellemelerdeki hata orani bu degere
   * ulasirsa rollout durdurulur. Verilmezse OTA_ROLLOUT_FAILURE_THRESHOLD_PERCENT.
   */
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(100)
  failureThresholdPercent?: number;

  /**
   * Geri donulecek surum. Rollout otomatik durdurulursa (veya "iptal et ve geri al" ile iptal
   * edilirse) yeni surumu almis/denemis cihazlar bu surume dondurulur. Bos ise her cihaz
   * rollout oncesi surumune doner.
   */
  @IsOptional()
  @IsMongoId()
  rollbackFirmwareId?: string;

  @IsOptional()
  @IsMongoId()
  createdBy?: string;
}

/** `POST /admin/firmware/rollouts/:rolloutId/cancel` govdesi. */
export class CancelRolloutDto {
  /** `true` → yeni surumu almis/denemis cihazlar geri donus kuyruguna alinir. */
  @IsOptional()
  @IsBoolean()
  rollback?: boolean;
}
