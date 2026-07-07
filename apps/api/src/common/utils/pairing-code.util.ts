import { createHash, randomBytes, timingSafeEqual } from 'crypto';

/** Karisikligi azaltmak icin 0/O, 1/I/L haric. */
const CHARSET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const CODE_LENGTH = 6;

export function normalizePairingCode(value: string): string {
  return value.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
}

export function generatePairingCode(): string {
  const bytes = randomBytes(CODE_LENGTH);
  let code = '';
  for (let i = 0; i < CODE_LENGTH; i++) {
    code += CHARSET[bytes[i]! % CHARSET.length];
  }
  return code;
}

export function hashPairingCode(raw: string): string {
  return createHash('sha256').update(normalizePairingCode(raw)).digest('hex');
}

export function issuePairingCode(): { raw: string; hash: string } {
  const raw = generatePairingCode();
  return { raw, hash: hashPairingCode(raw) };
}

export function isPairingCodeValid(
  stored: string | undefined,
  provided: string | undefined,
): boolean {
  if (!stored || !provided) return false;
  const normalized = normalizePairingCode(provided);
  if (normalized.length !== CODE_LENGTH) return false;

  const providedHash = hashPairingCode(normalized);
  const storedBuf = Buffer.from(stored);
  const providedBuf = Buffer.from(providedHash);
  if (storedBuf.length !== providedBuf.length) return false;
  return timingSafeEqual(storedBuf, providedBuf);
}
