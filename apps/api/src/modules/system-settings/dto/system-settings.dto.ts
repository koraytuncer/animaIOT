import {
  IsOptional,
  IsObject,
  IsInt,
  IsBoolean,
  IsString,
  IsEmail,
  Min,
  Max,
} from 'class-validator';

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
