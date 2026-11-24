import {
  IsEmail,
  IsString,
  IsOptional,
  IsUrl,
  IsMongoId,
  MaxLength,
  ValidateIf,
} from 'class-validator';
import { MESSAGES } from '../../common/messages';
import { IsWebhookUrl } from '../../common/validation/is-webhook-url.decorator';

export class PartnerLoginDto {
  @IsEmail()
  @MaxLength(254)
  email: string;

  // Üst sınır: aşırı uzun girdiyle bcrypt'i meşgul etmeyi engeller
  @IsString()
  @MaxLength(128)
  password: string;
}

/** Partner ayarlar sayfası — profil + webhook (config alanları admin'de, burada YOK). */
export class UpdatePartnerSettingsDto {
  @IsOptional()
  @IsString()
  @MaxLength(200)
  name?: string;

  @IsOptional()
  @IsString()
  @MaxLength(32)
  phone?: string;

  @IsOptional()
  @IsString()
  @MaxLength(32)
  taxNumber?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  taxOffice?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  billingAddress?: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  contactName?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  country?: string;

  @IsOptional()
  @IsString()
  @MaxLength(8)
  countryCode?: string;

  @IsOptional()
  @IsMongoId({ message: MESSAGES.common.invalidId })
  cityId?: string;

  @IsOptional()
  @IsMongoId({ message: MESSAGES.common.invalidId })
  districtId?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  city?: string;

  @IsOptional()
  @IsUrl({ require_tld: false })
  @MaxLength(2048)
  website?: string;

  @IsOptional()
  @IsString()
  @MaxLength(2048)
  logoUrl?: string;

  // Boş string webhook'u temizlemek anlamına gelir — sadece dolu değer URL kontrolünden geçer.
  // Production'da yalnızca herkese açık https adresleri kabul edilir (SSRF koruması).
  @ValidateIf((o: UpdatePartnerSettingsDto) => !!o.webhookUrl)
  @IsWebhookUrl()
  @IsOptional()
  webhookUrl?: string;
}
