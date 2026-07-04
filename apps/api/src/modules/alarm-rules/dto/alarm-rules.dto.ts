import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsInt,
  IsNumber,
  IsOptional,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';

export class AlarmThresholdsDto {
  @IsNumber()
  bodyTemperatureMin: number;

  @IsNumber()
  bodyTemperatureMax: number;

  @IsInt()
  @Min(0)
  heartRateMin: number;

  @IsInt()
  @Min(0)
  heartRateMax: number;

  @IsInt()
  @Min(0)
  @Max(100)
  batteryMin: number;

  @IsBoolean()
  coverOpenAlert: boolean;
}

export class UpdateSystemAlarmRuleDto {
  @ValidateNested()
  @Type(() => AlarmThresholdsDto)
  thresholds: AlarmThresholdsDto;

  @IsOptional()
  @IsBoolean()
  enabled?: boolean;
}

/** Firma varsayilan kurali — sistem kurali ile ayni govde. */
export class UpdateFirmaAlarmRuleDto extends UpdateSystemAlarmRuleDto {}
