import { plainToInstance } from 'class-transformer';
import {
  IsEmail,
  IsHexadecimal,
  IsIn,
  IsNumberString,
  IsOptional,
  IsString,
  IsUrl,
  Length,
  Matches,
  MinLength,
  validateSync,
} from 'class-validator';

/** .env.example'daki yer tutucu değerler — production'da reddedilir. */
const PLACEHOLDER_JWT_SECRETS = ['change-me-in-production', 'changeme', 'secret'];
const EXAMPLE_ENCRYPTION_KEY =
  '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef';
const PRODUCTION_JWT_SECRET_MIN_LENGTH = 32;
const BOOLEAN_STRINGS = ['true', 'false'];

class EnvironmentVariables {
  @IsString()
  MONGO_URI!: string;

  @IsString()
  @MinLength(16)
  JWT_SECRET!: string;

  /** Örn. 15m, 1h, "2 days", 900 (saniye) — jsonwebtoken `expiresIn` biçimi. */
  @IsOptional()
  @Matches(/^\d+ ?[a-zA-Z]*$/)
  JWT_EXPIRES_IN?: string;

  @IsOptional()
  @IsNumberString({ no_symbols: true })
  JWT_REFRESH_EXPIRES_DAYS?: string;

  /** AES-256-GCM için 32 bayt (tam 64 hex karakter). */
  @IsString()
  @IsHexadecimal()
  @Length(64, 64)
  SECRETS_ENCRYPTION_KEY!: string;

  @IsOptional()
  @IsIn(['development', 'production', 'test'])
  NODE_ENV?: string;

  @IsOptional()
  @IsString()
  CORS_ORIGINS?: string;

  @IsOptional()
  @IsNumberString({ no_symbols: true })
  PORT?: string;

  /**
   * Reverse proxy arkasında gerçek istemci IP'si için: `true`, hop sayısı (örn. `1`)
   * veya Express'in kabul ettiği liste (`loopback`, CIDR...). Boşsa proxy'ye güvenilmez.
   */
  @IsOptional()
  @IsString()
  TRUST_PROXY?: string;

  /** İlk süper admin — yalnızca sistemde hiç süper admin yokken kullanılır. */
  @IsOptional()
  @IsEmail()
  INITIAL_ADMIN_EMAIL?: string;

  @IsOptional()
  @IsString()
  @MinLength(8)
  INITIAL_ADMIN_PASSWORD?: string;

  @IsOptional()
  @IsString()
  MQTT_URL?: string;

  // --- Tarayıcı oturum cookie'si (web/admin refresh token) ---

  /** strict (varsayılan) | lax | none — none yalnızca ayrı site (cross-site) kurulumlarda. */
  @IsOptional()
  @IsIn(['strict', 'lax', 'none'])
  AUTH_COOKIE_SAMESITE?: string;

  /** Boşsa production'da true, geliştirmede false. */
  @IsOptional()
  @IsIn(BOOLEAN_STRINGS)
  AUTH_COOKIE_SECURE?: string;

  /** API ve paneller farklı alt alan adlarındaysa ortak üst alan adı (örn. .example.com). */
  @IsOptional()
  @IsString()
  AUTH_COOKIE_DOMAIN?: string;

  // --- Şifre sıfırlama e-postası ---

  /** E-postadaki bağlantıların panel adresleri (bireysel + partner → web, admin → admin paneli). */
  @IsOptional()
  @IsUrl({ require_tld: false, require_protocol: true, protocols: ['http', 'https'] })
  WEB_APP_URL?: string;

  @IsOptional()
  @IsUrl({ require_tld: false, require_protocol: true, protocols: ['http', 'https'] })
  ADMIN_APP_URL?: string;

  /** Sıfırlama bağlantısının geçerlilik süresi (dakika). */
  @IsOptional()
  @IsNumberString({ no_symbols: true })
  PASSWORD_RESET_TOKEN_TTL_MINUTES?: string;

  // --- MQTT tüketici ---

  @IsOptional()
  @IsIn(BOOLEAN_STRINGS)
  MQTT_REQUIRE_DEVICE_AUTH?: string;

  @IsOptional()
  @IsString()
  MQTT_SHARED_GROUP?: string;

  @IsOptional()
  @IsString()
  MQTT_CLIENT_ID?: string;

  @IsOptional()
  @IsNumberString({ no_symbols: true })
  MQTT_MAX_IN_FLIGHT?: string;

  // --- Cihaz hız sınırı ---

  @IsOptional()
  @IsNumberString({ no_symbols: true })
  DEVICE_RATE_LIMIT_PER_MIN?: string;

  @IsOptional()
  @IsNumberString({ no_symbols: true })
  DEVICE_RATE_LIMIT_IP_PER_MIN?: string;

  // --- OTA rollout ---

  @IsOptional()
  @IsNumberString({ no_symbols: true })
  OTA_ROLLOUT_FAILURE_THRESHOLD_PERCENT?: string;

  @IsOptional()
  @IsNumberString({ no_symbols: true })
  OTA_ROLLOUT_HALT_MIN_FAILURES?: string;

  @IsOptional()
  @IsNumberString({ no_symbols: true })
  OTA_RECORD_STALE_HOURS?: string;

  // --- Webhook gönderimi ---

  @IsOptional()
  @IsNumberString({ no_symbols: true })
  WEBHOOK_MAX_ATTEMPTS?: string;

  @IsOptional()
  @IsNumberString({ no_symbols: true })
  WEBHOOK_MAX_CONCURRENCY?: string;

  @IsOptional()
  @IsIn(BOOLEAN_STRINGS)
  WEBHOOK_ALLOW_HTTP?: string;

  @IsOptional()
  @IsIn(BOOLEAN_STRINGS)
  WEBHOOK_ALLOW_PRIVATE_TARGETS?: string;

  // --- Alarm ---

  @IsOptional()
  @IsNumberString({ no_symbols: true })
  ALARM_TRIGGER_CONSECUTIVE?: string;
}

export function validateEnv(config: Record<string, unknown>): Record<string, unknown> {
  // Boş bırakılan opsiyonel değişkenler (örn. `TRUST_PROXY=`) tanımsız sayılır
  const normalized = Object.fromEntries(
    Object.entries(config).filter(([, value]) => value !== ''),
  );
  const env = plainToInstance(EnvironmentVariables, normalized, {
    enableImplicitConversion: false,
  });
  const errors = validateSync(env, { skipMissingProperties: false });
  const problems = errors.map(
    (e) => `${e.property}: ${Object.values(e.constraints ?? {}).join(', ')}`,
  );

  // Production'a özel sıkılaştırma — örnek/yer tutucu sırlarla ayağa kalkmayı engeller.
  // Geliştirme ortamında .env.example değerleri çalışmaya devam eder.
  if (env.NODE_ENV === 'production') {
    const jwtSecret = env.JWT_SECRET ?? '';
    if (
      jwtSecret.length < PRODUCTION_JWT_SECRET_MIN_LENGTH ||
      PLACEHOLDER_JWT_SECRETS.includes(jwtSecret.toLowerCase())
    ) {
      problems.push(
        `JWT_SECRET: production'da en az ${PRODUCTION_JWT_SECRET_MIN_LENGTH} karakter ve yer tutucu olmayan bir deger olmali`,
      );
    }
    if ((env.SECRETS_ENCRYPTION_KEY ?? '').toLowerCase() === EXAMPLE_ENCRYPTION_KEY) {
      problems.push('SECRETS_ENCRYPTION_KEY: production\'da ornek anahtar kullanilamaz');
    }
  }

  if (problems.length > 0) {
    throw new Error(`Ortam degiskeni dogrulamasi basarisiz: ${problems.join('; ')}`);
  }
  return config;
}
