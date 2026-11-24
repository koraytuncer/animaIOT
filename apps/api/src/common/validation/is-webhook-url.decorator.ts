import { isIP } from 'net';
import { registerDecorator, type ValidationOptions } from 'class-validator';

/** Özel/loopback/link-local IP mi (SSRF hedefi olabilecek adresler). */
export function isPrivateIp(ip: string): boolean {
  const version = isIP(ip);
  if (version === 4) {
    const [a, b] = ip.split('.').map(Number);
    return (
      a === 0 ||
      a === 10 ||
      a === 127 ||
      (a === 100 && b >= 64 && b <= 127) ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) ||
      a >= 224
    );
  }
  if (version === 6) {
    const lower = ip.toLowerCase();
    if (lower === '::' || lower === '::1') return true;
    // IPv4-mapped (::ffff:a.b.c.d) — gömülü v4 adresine göre karar ver
    const mapped = lower.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/);
    if (mapped) return isPrivateIp(mapped[1]);
    return (
      lower.startsWith('fc') ||
      lower.startsWith('fd') ||
      lower.startsWith('fe8') ||
      lower.startsWith('fe9') ||
      lower.startsWith('fea') ||
      lower.startsWith('feb') ||
      lower.startsWith('::ffff:')
    );
  }
  return false;
}

/**
 * Webhook hedef URL'i güvenli mi?
 * Production: yalnızca https, kimlik bilgisi içermeyen, herkese açık bir host
 * (localhost / *.local / *.internal / özel IP reddedilir).
 * Geliştirme/test: http ve localhost'a izin verilir (simülatör webhook dinleyicisi için).
 *
 * Not: Bu yalnızca kayıt anındaki söz dizimi kontrolüdür; DNS üzerinden iç adrese
 * çözümlenen host'lar gönderim anında (dispatcher) ayrıca engellenmelidir.
 */
export function isSafeWebhookUrl(
  value: unknown,
  production = process.env.NODE_ENV === 'production',
): boolean {
  if (typeof value !== 'string' || value.length === 0 || value.length > 2048) return false;

  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return false;
  }

  if (url.username || url.password) return false;
  if (!production) return url.protocol === 'http:' || url.protocol === 'https:';
  if (url.protocol !== 'https:') return false;

  const host = url.hostname.toLowerCase().replace(/^\[|\]$/g, '');
  if (
    host === 'localhost' ||
    host.endsWith('.localhost') ||
    host.endsWith('.local') ||
    host.endsWith('.internal')
  ) {
    return false;
  }
  if (isIP(host)) return !isPrivateIp(host);
  // TLD zorunlu — tek etiketli iç host adları (ör. "redis") reddedilir
  return host.includes('.');
}

/** DTO alanı için webhook URL doğrulaması — hata `validation.isWebhookUrl` key'ine eşlenir. */
export function IsWebhookUrl(options?: ValidationOptions) {
  return (object: object, propertyName: string) => {
    registerDecorator({
      name: 'isWebhookUrl',
      target: object.constructor,
      propertyName,
      options,
      validator: {
        validate: (value: unknown) => isSafeWebhookUrl(value),
      },
    });
  };
}
