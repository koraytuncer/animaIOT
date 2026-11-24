import {
  IsString,
  IsOptional,
  IsIn,
  IsArray,
  IsObject,
  IsMongoId,
  IsEmail,
  ArrayMaxSize,
  MinLength,
  MaxLength,
  ValidateIf,
} from 'class-validator';
import { PartnerStatus, PARTNER_STATUS_VALUES } from '@repo/types';
import { MESSAGES } from '../../../common/messages';
import { IsWebhookUrl } from '../../../common/validation/is-webhook-url.decorator';
import { PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH } from '../../auth/auth.dto';

/** Admin partner oluşturma — partner adı + yetkili kişi + giriş bilgileri. */
export class CreatePartnerDto {
  @IsString()
  @MaxLength(200)
  name: string;

  @IsString()
  @MaxLength(100)
  contactFirstName: string;

  @IsString()
  @MaxLength(100)
  contactLastName: string;

  @IsEmail()
  @MaxLength(254)
  email: string;

  @IsString()
  @MaxLength(32)
  phone: string;

  @IsString()
  @MinLength(PASSWORD_MIN_LENGTH)
  @MaxLength(PASSWORD_MAX_LENGTH)
  password: string;
}

/** Admin partner bilgisi düzenleme — partner + bağlı company kullanıcı senkron güncellenir. */
export class UpdatePartnerInfoDto {
  @IsOptional()
  @IsString()
  @MaxLength(200)
  name?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  contactFirstName?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  contactLastName?: string;

  @IsOptional()
  @IsEmail()
  @MaxLength(254)
  email?: string;

  @IsOptional()
  @IsString()
  @MaxLength(32)
  phone?: string;
}

export class UpdatePartnerDto {
  @IsOptional()
  @IsIn(PARTNER_STATUS_VALUES)
  status?: PartnerStatus;

  // Boş string webhook'u temizler; dolu değer SSRF korumalı URL kontrolünden geçer
  @ValidateIf((o: UpdatePartnerDto) => !!o.webhookUrl)
  @IsWebhookUrl()
  @IsOptional()
  webhookUrl?: string;

  @IsOptional()
  @IsObject()
  deviceDefaults?: Record<string, unknown>;
}

export class AssignDevicesDto {
  @IsArray()
  @ArrayMaxSize(1000)
  @IsMongoId({ each: true, message: MESSAGES.common.invalidId })
  deviceIds: string[];
}
