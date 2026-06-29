import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsInt,
  IsOptional,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';

export class AlarmThresholdsDto {
  @IsInt()
  temperatureMin: number;

  @IsInt()
  temperatureMax: number;

  @IsInt()
  @Min(0)
  @Max(100)
  humidityMin: number;

  @IsInt()
  @Min(0)
  @Max(100)
  humidityMax: number;

  @IsInt()
  @Min(0)
  @Max(100)
  batteryMin: number;
}

export class UpdateSystemAlarmRuleDto {
  @ValidateNested()
  @Type(() => AlarmThresholdsDto)
  thresholds: AlarmThresholdsDto;

  @IsOptional()
  @IsBoolean()
  enabled?: boolean;
}
