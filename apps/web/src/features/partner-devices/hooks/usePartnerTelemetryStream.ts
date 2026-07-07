import { fetchEventSource } from '@microsoft/fetch-event-source';
import { useEffect, useState } from 'react';
import { usePartnerAuthStore } from '@/store/partnerAuthStore';
import type { DeviceTelemetry } from '../types/partnerDeviceTypes';

class FatalError extends Error {}

/** Partner cihaz detayında canlı telemetri SSE akışı. */
export function usePartnerTelemetryStream(
  deviceId: string | undefined,
  seed: DeviceTelemetry | null,
) {
  const token = usePartnerAuthStore((s) => s.token);
  const [telemetry, setTelemetry] = useState<DeviceTelemetry | null>(seed);
  const [connected, setConnected] = useState(false);

  const [prevSeed, setPrevSeed] = useState(seed);
  if (prevSeed !== seed) {
    setPrevSeed(seed);
    setTelemetry(seed);
  }

  useEffect(() => {
    if (!deviceId || !token) return;
    const ctrl = new AbortController();

    void fetchEventSource(`/api/partners/devices/${deviceId}/telemetry/stream`, {
      headers: { Authorization: `Bearer ${token}` },
      signal: ctrl.signal,
      openWhenHidden: false,
      async onopen(res) {
        if (res.ok && res.headers.get('content-type')?.includes('text/event-stream')) {
          setConnected(true);
          return;
        }
        throw new FatalError();
      },
      onmessage(ev) {
        if (!ev.data) return;
        try {
          setTelemetry(JSON.parse(ev.data) as DeviceTelemetry);
        } catch {
          // hatalı payload'ı yoksay
        }
      },
      onclose() {
        setConnected(false);
        throw new Error('closed');
      },
      onerror(err) {
        setConnected(false);
        if (err instanceof FatalError) throw err;
        return 3000;
      },
    }).catch(() => {
      // FatalError — token yenilenince effect tekrar dener.
    });

    return () => ctrl.abort();
  }, [deviceId, token]);

  return { telemetry, connected };
}
