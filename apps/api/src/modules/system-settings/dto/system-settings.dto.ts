import { IsOptional, IsInt, IsBoolean, IsString, IsEmail, Min, Max } from 'class-validator';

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
