import {
  IsEmail,
  IsString,
  MinLength,
  MaxLength,
  IsOptional,
  IsIn,
} from 'class-validator';
import { PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH } from '@repo/types';
import { COUNTRY_CODES } from '../../common/countries';

// Parola sınırları istemcilerle ortak kaynaktan gelir (@repo/types).
export { PASSWORD_MIN_LENGTH, PASSWORD_MAX_LENGTH };

export class RegisterDto {
  @IsString()
  @MaxLength(100)
  firstName: string;

  @IsString()
  @MaxLength(100)
  lastName: string;

  @IsEmail()
  @MaxLength(254)
  email: string;

  @IsOptional()
  @IsString()
  @MaxLength(32)
  phone?: string;

  @IsString()
  @MinLength(PASSWORD_MIN_LENGTH)
  @MaxLength(PASSWORD_MAX_LENGTH)
  password: string;

  @IsOptional()
  @IsIn(COUNTRY_CODES)
  country?: string;

  @IsOptional()
  @IsString()
  @MaxLength(8)
  language?: string;

  @IsOptional()
  @IsIn(['individual', 'corporate'])
  accountType?: string;
}

export class LoginDto {
  @IsEmail()
  @MaxLength(254)
  email: string;

  // Üst sınır: aşırı uzun girdiyle bcrypt'i meşgul etmeyi engeller
  @IsString()
  @MaxLength(128)
  password: string;
}

/**
 * Gövde akışında (mobil/API istemcisi) zorunlu; tarayıcı istemcilerinde token httpOnly
 * cookie'den okunduğu için gövde boş gelir — zorunluluk controller'da denetlenir.
 */
export class RefreshTokenDto {
  @IsOptional()
  @IsString()
  @MaxLength(512)
  refresh_token?: string;
}

export class LogoutDto {
  @IsOptional()
  @IsString()
  @MaxLength(512)
  refresh_token?: string;
}

/** Oturum açmış kullanıcının kendi parolasını değiştirmesi. */
export class ChangePasswordDto {
  @IsString()
  @MaxLength(128)
  currentPassword: string;

  @IsString()
  @MinLength(PASSWORD_MIN_LENGTH)
  @MaxLength(PASSWORD_MAX_LENGTH)
  newPassword: string;
}

/** "Şifremi unuttum" — yanıt, hesabın varlığından bağımsız olarak aynıdır. */
export class ForgotPasswordDto {
  @IsEmail()
  @MaxLength(254)
  email: string;
}

/** E-postadaki bağlantının token'ı ile yeni parola belirleme. */
export class ResetPasswordDto {
  // Ham token 64 hex karakterdir; üst sınır yalnızca aşırı uzun girdiyi keser
  @IsString()
  @MaxLength(256)
  token: string;

  @IsString()
  @MinLength(PASSWORD_MIN_LENGTH)
  @MaxLength(PASSWORD_MAX_LENGTH)
  password: string;
}

export class UpdateProfileDto {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  firstName?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  lastName?: string;

  @IsOptional()
  @IsString()
  @MaxLength(32)
  phone?: string;

  /** Kurumsal kullanıcılar için şirket bilgileri */
  @IsOptional()
  @IsString()
  @MaxLength(200)
  companyName?: string;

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
  @MaxLength(8)
  companyCountryCode?: string;

  // Not: web formu boş string gönderebildiği için IsMongoId yerine uzunluk sınırı
  @IsOptional()
  @IsString()
  @MaxLength(24)
  companyCityId?: string;

  @IsOptional()
  @IsString()
  @MaxLength(24)
  companyDistrictId?: string;
}
