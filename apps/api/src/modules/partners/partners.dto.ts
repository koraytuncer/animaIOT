import {
  IsEmail,
  IsString,
  IsOptional,
  IsUrl,
  IsMongoId,
  ValidateIf,
} from 'class-validator';
import { MESSAGES } from '../../common/messages';

export class PartnerLoginDto {
  @IsEmail()
  email: string;

  @IsString()
  password: string;
}

/** Partner ayarlar sayfası — profil + webhook (config alanları admin'de, burada YOK). */
export class UpdatePartnerSettingsDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  phone?: string;

  @IsOptional()
  @IsString()
  taxNumber?: string;

  @IsOptional()
  @IsString()
  taxOffice?: string;

  @IsOptional()
  @IsString()
  billingAddress?: string;

  @IsOptional()
  @IsString()
  contactName?: string;

  @IsOptional()
  @IsString()
  country?: string;

  @IsOptional()
  @IsString()
  countryCode?: string;

  @IsOptional()
  @IsMongoId({ message: MESSAGES.common.invalidId })
  cityId?: string;

  @IsOptional()
  @IsMongoId({ message: MESSAGES.common.invalidId })
  districtId?: string;

  @IsOptional()
  @IsString()
  city?: string;

  @IsOptional()
  @IsUrl({ require_tld: false })
  website?: string;

  @IsOptional()
  @IsString()
  logoUrl?: string;

  // Boş string webhook'u temizlemek anlamına gelir — sadece dolu değer URL kontrolünden geçer
  @ValidateIf((o: UpdatePartnerSettingsDto) => !!o.webhookUrl)
  @IsUrl({ require_tld: false })
  @IsOptional()
  webhookUrl?: string;
}
