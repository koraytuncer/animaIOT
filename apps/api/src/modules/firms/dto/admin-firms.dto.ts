import {
  IsString,
  IsOptional,
  IsIn,
  IsArray,
  IsObject,
  IsMongoId,
  IsEmail,
  MinLength,
} from 'class-validator';
import { FirmaStatus, FIRMA_STATUS_VALUES } from '@repo/types';
import { MESSAGES } from '../../../common/messages';

/** Admin firma oluşturma — firma adı + yetkili kişi + giriş bilgileri. */
export class CreateFirmDto {
  @IsString()
  name: string;

  @IsString()
  contactFirstName: string;

  @IsString()
  contactLastName: string;

  @IsEmail()
  email: string;

  @IsString()
  phone: string;

  @IsString()
  @MinLength(8)
  password: string;
}

/** Admin firma bilgisi düzenleme — firma + bağlı company kullanıcı senkron güncellenir. */
export class UpdateFirmInfoDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  contactFirstName?: string;

  @IsOptional()
  @IsString()
  contactLastName?: string;

  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsString()
  phone?: string;
}

export class UpdateFirmDto {
  @IsOptional()
  @IsIn(FIRMA_STATUS_VALUES)
  status?: FirmaStatus;

  @IsOptional()
  @IsString()
  webhookUrl?: string;

  @IsOptional()
  @IsObject()
  deviceDefaults?: Record<string, unknown>;
}

export class AssignDevicesDto {
  @IsArray()
  @IsMongoId({ each: true, message: MESSAGES.common.invalidId })
  deviceIds: string[];
}
