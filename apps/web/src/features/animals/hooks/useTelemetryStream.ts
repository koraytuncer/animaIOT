import { http } from '@/core/api/http';
import { useEventStream } from '@/hooks/useEventStream';
import { useAuthStore } from '@/store/authStore';
import type { AnimalTelemetry } from '../types/animalDetailTypes';

const getToken = () => useAuthStore.getState().accessToken;

/**
 * Hayvan detayında canlı telemetri SSE akışı — gerçek cihaz verisi
 * (backend MQTT/HTTP ingest → yayın). Ortak davranış `useEventStream`'tedir.
 */
export function useTelemetryStream(
  animalId: string | undefined,
  seed: AnimalTelemetry,
): { telemetry: AnimalTelemetry; connected: boolean } {
  const { data, connected } = useEventStream<AnimalTelemetry>({
    url: animalId ? `/api/animals/${animalId}/telemetry/stream` : null,
    seed,
    getToken,
    refreshSession: http.refreshSession,
  });
  return { telemetry: data, connected };
}
