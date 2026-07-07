import { createHash, randomBytes, timingSafeEqual } from 'crypto';

const PREFIX = 'ds_';

export function generateDeviceSecret(): string {
  return `${PREFIX}${randomBytes(24).toString('hex')}`;
}

export function hashDeviceSecret(raw: string): string {
  return createHash('sha256').update(raw).digest('hex');
}

export function isRawDeviceSecret(value: string): boolean {
  return value.startsWith(PREFIX) && value.length > PREFIX.length + 16;
}

export function issueDeviceSecret(): { raw: string; hash: string } {
  const raw = generateDeviceSecret();
  return { raw, hash: hashDeviceSecret(raw) };
}

/** Hash veya legacy duz metin ile dogrular. */
export function isDeviceSecretValid(stored: string | undefined, provided: string | undefined): boolean {
  if (!stored || !provided) return false;

  if (isRawDeviceSecret(stored)) {
    const storedBuf = Buffer.from(stored);
    const providedBuf = Buffer.from(provided);
    if (storedBuf.length !== providedBuf.length) return false;
    return timingSafeEqual(storedBuf, providedBuf);
  }

  const providedHash = hashDeviceSecret(provided);
  const storedBuf = Buffer.from(stored);
  const providedBuf = Buffer.from(providedHash);
  if (storedBuf.length !== providedBuf.length) return false;
  return timingSafeEqual(storedBuf, providedBuf);
}
