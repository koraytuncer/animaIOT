import type { MessageEvent } from '@nestjs/common';
import { interval, map, merge, takeUntil, timer, type Observable } from 'rxjs';
import {
  TELEMETRY_SSE_HEARTBEAT_MS,
  TELEMETRY_SSE_MAX_LIFETIME_MS,
} from '../telemetry.constants';

export interface SseLifecycleOptions {
  heartbeatMs?: number;
  maxLifetimeMs?: number;
}

/**
 * SSE akisina heartbeat + azami omur ekler.
 * - Heartbeat: bos veri tasiyan "ping" olayi; saatlik okumalarda proxy'lerin baglantiyi
 *   idle sayip kapatmasini onler (istemciler bos data'yi yok sayar).
 * - Azami omur: akis sure dolunca tamamlanir; istemci yeniden baglanir ve JWT + sahiplik
 *   kontrolu yeniden calisir (token suresi dolmus / cihaz baska kiraciya gecmis akislar
 *   sonsuza kadar acik kalmaz).
 */
export function withSseLifecycle(
  source$: Observable<MessageEvent>,
  options: SseLifecycleOptions = {},
): Observable<MessageEvent> {
  const heartbeatMs = options.heartbeatMs ?? TELEMETRY_SSE_HEARTBEAT_MS;
  const maxLifetimeMs = options.maxLifetimeMs ?? TELEMETRY_SSE_MAX_LIFETIME_MS;

  const heartbeat$ = interval(heartbeatMs).pipe(
    map((): MessageEvent => ({ type: 'ping', data: '' })),
  );

  return merge(source$, heartbeat$).pipe(takeUntil(timer(maxLifetimeMs)));
}
