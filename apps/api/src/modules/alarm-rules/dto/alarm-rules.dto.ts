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

/**
 * Firma sadece sayisal esikleri (vucut sicakligi, nabiz, pil) yonetir.
 * coverOpenAlert ve enabled (alarmlarin tamamen kapatilmasi) idari kararlardir,
 * admin panelinden sistem varsayilani uzerinden yonetilir — firma bunlari degistiremez.
 */
export class FirmaAlarmThresholdsDto {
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
}

export class UpdateFirmaAlarmRuleDto {
  @ValidateNested()
  @Type(() => FirmaAlarmThresholdsDto)
  thresholds: FirmaAlarmThresholdsDto;
}
