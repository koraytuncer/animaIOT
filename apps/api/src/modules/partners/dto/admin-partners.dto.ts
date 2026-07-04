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
import { PartnerStatus, PARTNER_STATUS_VALUES } from '@repo/types';
import { MESSAGES } from '../../../common/messages';

/** Admin partner oluşturma — partner adı + yetkili kişi + giriş bilgileri. */
export class CreatePartnerDto {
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

/** Admin partner bilgisi düzenleme — partner + bağlı company kullanıcı senkron güncellenir. */
export class UpdatePartnerInfoDto {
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

export class UpdatePartnerDto {
  @IsOptional()
  @IsIn(PARTNER_STATUS_VALUES)
  status?: PartnerStatus;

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
