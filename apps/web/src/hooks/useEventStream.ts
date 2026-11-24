import { fetchEventSource } from '@microsoft/fetch-event-source';
import { useEffect, useState } from 'react';

/** Yeniden denenmeyecek hata (yetki yok / kaynak yok / oturum yenilenemedi). */
class FatalStreamError extends Error {}

const BASE_RETRY_MS = 1_000;
const MAX_RETRY_MS = 30_000;

interface UseEventStreamOptions<T> {
  /** SSE adresi; null/undefined ise bağlantı kurulmaz. */
  url: string | null | undefined;
  /** Akıştan ilk olay gelene kadar gösterilecek başlangıç değeri. */
  seed: T;
  getToken: () => string | null | undefined;
  /** 401'de access token'ı yeniler (`@repo/http` istemcisinin `refreshSession`'ı). */
  refreshSession: () => Promise<string | null>;
}

/**
 * Yetkili SSE akışı — bireysel ve partner telemetri akışlarının ortak hook'u.
 *
 * EventSource `Authorization` header'ı gönderemediği için fetch-event-source kullanılır.
 * 401'de oturum yenilenip aynı bağlantı yeni token'la tekrar denenir (boşta kalan detay
 * sayfasında akış sessizce ölmez); ağ hatalarında üstel geri çekilmeyle yeniden bağlanır.
 */
export function useEventStream<T>({
  url,
  seed,
  getToken,
  refreshSession,
}: UseEventStreamOptions<T>): { data: T; connected: boolean } {
  const [data, setData] = useState<T>(seed);
  const [connected, setConnected] = useState(false);

  // Detay yüklenip taban değer gelince akışın başlangıç değerini güncelle.
  const [prevSeed, setPrevSeed] = useState(seed);
  if (prevSeed !== seed) {
    setPrevSeed(seed);
    setData(seed);
  }

  useEffect(() => {
    if (!url) return;

    const ctrl = new AbortController();
    // fetch-event-source her denemede aynı header nesnesini okur; token yenilenince güncellenir.
    const headers: Record<string, string> = {};
    let attempt = 0;
    let refreshedSinceOpen = false;

    void (async () => {
      // Access token yalnızca bellektedir: sayfa yenilendiyse önce cookie ile sessizce alınır.
      const initialToken = getToken() ?? (await refreshSession());
      if (!initialToken || ctrl.signal.aborted) return;
      headers.Authorization = `Bearer ${initialToken}`;

      await fetchEventSource(url, {
      headers,
      signal: ctrl.signal,
      openWhenHidden: false,
      async onopen(res) {
        if (res.ok && res.headers.get('content-type')?.includes('text/event-stream')) {
          attempt = 0;
          refreshedSinceOpen = false;
          setConnected(true);
          return;
        }
        if (res.status === 401 && !refreshedSinceOpen) {
          refreshedSinceOpen = true;
          const freshToken = await refreshSession();
          if (freshToken) {
            headers.Authorization = `Bearer ${freshToken}`;
            throw new Error('token refreshed'); // yeni token'la tekrar dene
          }
        }
        if (res.status >= 400 && res.status < 500) throw new FatalStreamError();
        throw new Error(`stream open failed: ${res.status}`);
      },
      onmessage(ev) {
        if (!ev.data) return;
        try {
          setData(JSON.parse(ev.data) as T);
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
        if (err instanceof FatalStreamError) throw err; // durdur
        attempt += 1;
        return Math.min(MAX_RETRY_MS, BASE_RETRY_MS * 2 ** (attempt - 1));
      },
      });
    })().catch(() => {
      // FatalStreamError — sessizce dur.
    });

    return () => {
      ctrl.abort();
      setConnected(false);
    };
  }, [url, getToken, refreshSession]);

  return { data, connected };
}
