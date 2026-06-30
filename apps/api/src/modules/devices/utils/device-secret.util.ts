import { randomBytes, timingSafeEqual } from 'crypto';

/** Cihaz olustururken benzersiz bir OTA/telemetri sirri uretir. */
export function generateDeviceSecret(): string {
  return `ds_${randomBytes(24).toString('hex')}`;
}

/** Sabit zamanli karsilastirma — cihaz var/yok bilgisini zamanlama farkiyla sizdirmaz. */
export function isDeviceSecretValid(stored: string | undefined, provided: string | undefined): boolean {
  if (!stored || !provided) return false;
  const storedBuf = Buffer.from(stored);
  const providedBuf = Buffer.from(provided);
  if (storedBuf.length !== providedBuf.length) return false;
  return timingSafeEqual(storedBuf, providedBuf);
}
