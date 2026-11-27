import { useState } from 'react';
import { apiBaseUrl, http } from '@/api/http';
import { useEventStream } from '@/api/useEventStream';
import { useAuthStore } from '@/store/authStore';
import type { AnimalDetail, AnimalTelemetry } from '../types/animalDetailTypes';
import { useAnimalDetail } from './useAnimals';

const getToken = () => useAuthStore.getState().accessToken;

/** İki okumadan daha yeni olanı — sorgu yenilemesi akıştan sonra gelirse geri gidilmez. */
function latest(a: AnimalTelemetry | null, b: AnimalTelemetry | null): AnimalTelemetry | null {
  if (!a) return b;
  if (!b) return a;
  return Date.parse(b.updatedAt) >= Date.parse(a.updatedAt) ? b : a;
}

/** Canlı okumayı detaya işler: son ölçümler + cihazın pil/kapak/son iletişim bilgisi. */
function mergeLive(detail: AnimalDetail, live: AnimalTelemetry | null): AnimalDetail {
  const telemetry = latest(detail.telemetry, live);
  if (!live || telemetry !== live || !detail.device) return { ...detail, telemetry };
  return {
    ...detail,
    telemetry,
    device: {
      ...detail.device,
      battery: live.battery ?? detail.device.battery,
      coverStatus: live.coverOpen === undefined ? detail.device.coverStatus : live.coverOpen ? 'open' : 'closed',
      lastCommunication: live.updatedAt,
    },
  };
}

/**
 * Hayvan detayı + canlı telemetri (SSE `GET /animals/:id/telemetry/stream`).
 *
 * Akış yalnız ekran odaktayken, uygulama ön plandayken ve hayvana cihaz atanmışken açıktır.
 * Akış art arda açılamazsa (ağ/proxy SSE'yi kesiyor vb.) 10 sn'lik polling yedek olarak devreye
 * girer; akış yeniden bağlanınca polling durur.
 */
export function useLiveAnimalDetail(id: string | undefined, focused: boolean) {
  // Akışın son durumu bir önceki render'dan alınır (polling kararı sorgudan önce verilmeli).
  const [streamFailed, setStreamFailed] = useState(false);
  const query = useAnimalDetail(id, { polling: focused && streamFailed });
  const hasDevice = !!query.data?.device;

  const stream = useEventStream<AnimalTelemetry>({
    url: id && hasDevice ? `${apiBaseUrl}/animals/${id}/telemetry/stream` : null,
    enabled: focused,
    getToken,
    refreshSession: http.refreshSession,
  });
  if (stream.failed !== streamFailed) setStreamFailed(stream.failed);

  const data = query.data ? mergeLive(query.data, stream.data) : undefined;
  // Sorgu sonucu yayılmaz: React Query yalnız okunan alanlar değişince yeniden render ettirir.
  return {
    data,
    live: stream.connected,
    isPending: query.isPending,
    isError: query.isError,
    isRefetching: query.isRefetching,
    refetch: query.refetch,
  };
}
