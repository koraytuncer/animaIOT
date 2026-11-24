import {
  IsOptional,
  IsInt,
  IsBoolean,
  IsString,
  IsEmail,
  Min,
  Max,
  MaxLength,
} from 'class-validator';

export class UpdateSystemSettingsDto {
  @IsOptional()
  @IsInt()
  @Min(1)
  maxDevicesPerPartner?: number;

  @IsOptional()
  @IsInt()
  @Min(5)
  sessionTimeoutMinutes?: number;
}

export class UpdateSmtpSettingsDto {
  @IsString()
  @MaxLength(255)
  host: string;

  @IsInt()
  @Min(1)
  @Max(65535)
  port: number;

  @IsBoolean()
  secure: boolean;

  @IsString()
  @MaxLength(255)
  user: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  password?: string;

  @IsEmail()
  fromAddress: string;

  @IsString()
  @MaxLength(200)
  fromName: string;
}
