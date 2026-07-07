import { fetchEventSource } from '@microsoft/fetch-event-source';
import { useEffect, useState } from 'react';
import { useAuthStore } from '@/store/authStore';
import type { AnimalTelemetry } from '../types/animalDetailTypes';

/** Yeniden denenmeyecek hata (ör. 401) — token yenilenince effect tekrar bağlanır. */
class FatalError extends Error {}

/**
 * Canlı telemetri SSE akışı — gerçek cihaz verisi (backend MQTT/HTTP ingest → yayın).
 * İstemci simülasyonu (eski useLiveTelemetry) yerine kullanılır.
 *
 * EventSource `Authorization` header'ı gönderemediği için fetch-event-source kullanılır.
 * Token değişince (axios istemcisi 401'de sessizce yeniler) effect yeniden bağlanır.
 */
export function useTelemetryStream(
  animalId: string | undefined,
  seed: AnimalTelemetry,
): { telemetry: AnimalTelemetry; connected: boolean } {
  const token = useAuthStore((s) => s.token);
  const [telemetry, setTelemetry] = useState<AnimalTelemetry>(seed);
  const [connected, setConnected] = useState(false);

  // Detay yüklenip taban telemetri gelince akışın başlangıç değerini güncelle.
  const [prevSeed, setPrevSeed] = useState(seed);
  if (prevSeed !== seed) {
    setPrevSeed(seed);
    setTelemetry(seed);
  }

  useEffect(() => {
    if (!animalId || !token) return;
    const ctrl = new AbortController();

    void fetchEventSource(`/api/animals/${animalId}/telemetry/stream`, {
      headers: { Authorization: `Bearer ${token}` },
      signal: ctrl.signal,
      openWhenHidden: false,
      async onopen(res) {
        if (res.ok && res.headers.get('content-type')?.includes('text/event-stream')) {
          setConnected(true);
          return;
        }
        // 401/403: token yenilenince (effect token değişimiyle) tekrar bağlanır.
        throw new FatalError();
      },
      onmessage(ev) {
        if (!ev.data) return;
        try {
          setTelemetry(JSON.parse(ev.data) as AnimalTelemetry);
        } catch {
          // hatalı payload'ı yoksay
        }
      },
      onclose() {
        setConnected(false);
        throw new Error('closed'); // yeniden bağlan
      },
      onerror(err) {
        setConnected(false);
        if (err instanceof FatalError) throw err; // durdur
        return 3000; // ağ hatası — 3sn sonra tekrar dene
      },
    }).catch(() => {
      // FatalError — sessizce dur; token yenilenince effect tekrar dener.
    });

    return () => ctrl.abort();
  }, [animalId, token]);

  return { telemetry, connected };
}
