import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  InjectThrottlerStorage,
  ThrottlerException,
  type ThrottlerStorage,
} from '@nestjs/throttler';

const WINDOW_MS = 60_000;
const DEFAULT_DEVICE_LIMIT = 60;
const DEFAULT_IP_LIMIT = 6000;

interface DeviceRequest {
  ip?: string;
  body?: { deviceCode?: unknown };
  headers?: Record<string, string | string[] | undefined>;
}

/**
 * Cihaz uclari (device-gateway, ota) icin hiz siniri — IP yerine CIHAZ basina.
 *
 * Global ThrottlerGuard IP bazlidir: ayni NAT/reverse-proxy arkasindaki tum filo tek
 * kovayi paylasir (10k cihaz OTA poll'u 429 alir), kendi IP'si olan tek bir cihaz ise
 * dakikada yuzlerce satir yazabilir. Bu guard:
 *  - `deviceCode` basina dakikada DEVICE_RATE_LIMIT_PER_MIN istek,
 *  - IP basina cok daha genis bir tavan (rastgele deviceCode ile sel/bellek sisirme korumasi)
 * uygular. Controller'da `@SkipThrottle()` ile global IP siniri devre disi birakilir.
 *
 * NOT: Sayaclar ThrottlerModule deposundadir (varsayilan: surec-ici bellek). Birden fazla
 * instance'ta sinir instance basina uygulanir (bkz. docs/architecture.md).
 */
@Injectable()
export class DeviceRateLimitGuard implements CanActivate {
  private readonly deviceLimit: number;
  private readonly ipLimit: number;

  constructor(
    @InjectThrottlerStorage() private readonly storage: ThrottlerStorage,
    config: ConfigService,
  ) {
    this.deviceLimit = positive(
      config.get<string>('DEVICE_RATE_LIMIT_PER_MIN'),
      DEFAULT_DEVICE_LIMIT,
    );
    this.ipLimit = positive(
      config.get<string>('DEVICE_RATE_LIMIT_IP_PER_MIN'),
      DEFAULT_IP_LIMIT,
    );
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<DeviceRequest>();

    const ip = request.ip ?? 'unknown';
    await this.hit(`device-ip:${ip}`, this.ipLimit, 'device-ip');

    const deviceCode = extractDeviceCode(request);
    if (deviceCode) {
      await this.hit(`device:${deviceCode}`, this.deviceLimit, 'device');
    }
    return true;
  }

  private async hit(key: string, limit: number, name: string): Promise<void> {
    const record = await this.storage.increment(key, WINDOW_MS, limit, WINDOW_MS, name);
    if (record.isBlocked || record.totalHits > limit) {
      throw new ThrottlerException();
    }
  }
}

function positive(raw: string | undefined, fallback: number): number {
  const value = Number(raw);
  return Number.isFinite(value) && value > 0 ? value : fallback;
}

/** deviceCode: JSON govdesi veya `x-device-code` basligi (OTA indirme). Uzunluk sinirli. */
export function extractDeviceCode(request: DeviceRequest): string | undefined {
  const fromBody = request.body?.deviceCode;
  const header = request.headers?.['x-device-code'];
  const candidate =
    typeof fromBody === 'string' ? fromBody : Array.isArray(header) ? header[0] : header;
  if (typeof candidate !== 'string') return undefined;
  const trimmed = candidate.trim();
  return trimmed.length > 0 && trimmed.length <= 64 ? trimmed : undefined;
}
