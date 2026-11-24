import { partnerHttp } from '@/core/api/partnerHttp';
import { useEventStream } from '@/hooks/useEventStream';
import { usePartnerAuthStore } from '@/store/partnerAuthStore';
import type { DeviceTelemetry } from '../types/partnerDeviceTypes';

const getToken = () => usePartnerAuthStore.getState().accessToken;

/** Partner cihaz detayında canlı telemetri SSE akışı. Ortak davranış `useEventStream`'tedir. */
export function usePartnerTelemetryStream(
  deviceId: string | undefined,
  seed: DeviceTelemetry | null,
): { telemetry: DeviceTelemetry | null; connected: boolean } {
  const { data, connected } = useEventStream<DeviceTelemetry | null>({
    url: deviceId ? `/api/partners/devices/${deviceId}/telemetry/stream` : null,
    seed,
    getToken,
    refreshSession: partnerHttp.refreshSession,
  });
  return { telemetry: data, connected };
}
