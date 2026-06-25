import {
  IsEmail,
  IsString,
  IsOptional,
  MinLength,
  IsUrl,
} from 'class-validator';

/** Firma kaydı — minimal: ad, e-posta, telefon, şifre. */
export class RegisterFirmaDto {
  @IsString()
  name: string;

  @IsEmail()
  email: string;

  @IsString()
  phone: string;

  @IsString()
  @MinLength(6)
  password: string;
}

export class FirmaLoginDto {
  @IsEmail()
  email: string;

  @IsString()
  password: string;
}

/** Firma ayarlar sayfası — profil + webhook (config alanları admin'de, burada YOK). */
export class UpdateFirmaSettingsDto {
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
  city?: string;

  @IsOptional()
  @IsUrl({ require_tld: false })
  website?: string;

  @IsOptional()
  @IsString()
  logoUrl?: string;

  @IsOptional()
  @IsUrl({ require_tld: false })
  webhookUrl?: string;
}
