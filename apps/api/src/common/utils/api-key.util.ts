import { createHash, randomBytes } from 'crypto';

const PREFIX = 'ak_';

/** Yeni partner entegrasyon API anahtarı üretir (ham değer — yalnızca oluşturma/yenilemede döner). */
export function generateApiKey(): string {
  return `${PREFIX}${randomBytes(24).toString('hex')}`;
}

/** Ham API anahtarının SHA-256 özeti — MongoDB'de yalnızca bu saklanır. */
export function hashApiKey(raw: string): string {
  return createHash('sha256').update(raw).digest('hex');
}

/** Maskelenmiş gösterim için son 4 karakter. */
export function getApiKeyHint(raw: string): string {
  return raw.slice(-4);
}

/** Profil/liste için maskelenmiş anahtar (tam değer asla dönmez). */
export function maskApiKey(hint?: string): string {
  return hint ? `${PREFIX}${'•'.repeat(20)}${hint}` : `${PREFIX}${'•'.repeat(24)}`;
}

/** Migration: düz metin anahtar mı yoksa hash mi ayırt eder. */
export function isRawApiKey(value: string): boolean {
  return value.startsWith(PREFIX) && value.length > PREFIX.length + 16;
}
