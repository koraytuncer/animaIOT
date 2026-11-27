import { fetch } from 'expo/fetch';
import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

/** Yeniden denenmeyecek hata (yetki yok / kaynak yok / oturum yenilenemedi). */
class FatalStreamError extends Error {}

const BASE_RETRY_MS = 1_000;
const MAX_RETRY_MS = 30_000;
/** Art arda bu kadar açılamayan bağlantıdan sonra `failed` true olur — çağıran polling'e düşer. */
const FAILURES_BEFORE_FALLBACK = 3;

interface UseEventStreamOptions {
  /** SSE adresi (tam URL); null/undefined ise bağlantı kurulmaz. */
  url: string | null | undefined;
  /** false iken bağlantı kapalı tutulur (ör. ekran odakta değil). */
  enabled?: boolean;
  getToken: () => string | null | undefined;
  /** 401'de access token'ı yeniler (`@repo/http` istemcisinin `refreshSession`'ı). */
  refreshSession: () => Promise<string | null>;
}

interface EventStreamState<T> {
  /** Akıştan gelen son olay; bağlantı adresi değişince sıfırlanır. */
  data: T | null;
  connected: boolean;
  /** Akış art arda açılamadı ya da kalıcı olarak reddedildi — çağıran yedek yola (polling) geçmeli. */
  failed: boolean;
}

/** Uygulama ön planda mı — arka planda akış kapatılır (pil + bağlantı). */
function useAppActive(): boolean {
  const isActive = (status: string | null | undefined) => status !== 'background';
  const [active, setActive] = useState(() => isActive(AppState.currentState));
  useEffect(() => {
    const sub = AppState.addEventListener('change', (status) => setActive(isActive(status)));
    return () => sub.remove();
  }, []);
  return active;
}

/**
 * SSE gövdesini olaylara ayırır. Yalnız varsayılan (`message`) olayların `data`'sı iletilir;
 * sunucunun `ping` (heartbeat) olayları ve yorum satırları yok sayılır.
 */
async function readEvents(
  body: ReadableStream<Uint8Array>,
  onData: (data: string) => void,
): Promise<void> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let dataLines: string[] = [];
  let eventType = '';

  const handleLine = (line: string) => {
    if (line === '') {
      if (dataLines.length && (eventType === '' || eventType === 'message')) onData(dataLines.join('\n'));
      dataLines = [];
      eventType = '';
      return;
    }
    if (line.startsWith(':')) return;
    const colon = line.indexOf(':');
    const field = colon === -1 ? line : line.slice(0, colon);
    let value = colon === -1 ? '' : line.slice(colon + 1);
    if (value.startsWith(' ')) value = value.slice(1);
    if (field === 'data') dataLines.push(value);
    else if (field === 'event') eventType = value;
  };

  for (;;) {
    const { value, done } = await reader.read();
    if (done) return;
    buffer += decoder.decode(value, { stream: true });
    for (;;) {
      const index = buffer.search(/\r\n|\r|\n/);
      if (index === -1) break;
      // Parça "\r" ile bitiyorsa "\r\n"in ikinci yarısı sonraki parçada olabilir — bekle.
      if (buffer[index] === '\r' && index === buffer.length - 1) break;
      const separatorLength = buffer[index] === '\r' && buffer[index + 1] === '\n' ? 2 : 1;
      handleLine(buffer.slice(0, index));
      buffer = buffer.slice(index + separatorLength);
    }
  }
}

/**
 * Yetkili SSE akışı — web'deki `useEventStream`'in mobil karşılığı.
 *
 * React Native'de `EventSource` yoktur; `expo/fetch` gövdeyi akış olarak okuyabildiği için ek
 * paket gerekmez. Token `Authorization` başlığıyla gider (gövde modu oturumu). 401'de oturum bir
 * kez yenilenip aynı bağlantı yeni token'la denenir; ağ hatalarında üstel geri çekilmeyle
 * yeniden bağlanılır. Uygulama arka plana geçince ya da `enabled` false olunca bağlantı kapanır.
 */
export function useEventStream<T>({
  url,
  enabled = true,
  getToken,
  refreshSession,
}: UseEventStreamOptions): EventStreamState<T> {
  const appActive = useAppActive();
  const [data, setData] = useState<T | null>(null);
  const [connected, setConnected] = useState(false);
  const [failed, setFailed] = useState(false);

  // Başka kaynağa geçilince önceki kaynağın son olayı gösterilmesin.
  const [prevUrl, setPrevUrl] = useState(url);
  if (prevUrl !== url) {
    setPrevUrl(url);
    setData(null);
  }

  const active = !!url && enabled && appActive;

  useEffect(() => {
    if (!url || !active) return;

    const ctrl = new AbortController();
    let retryTimer: ReturnType<typeof setTimeout> | undefined;
    const wait = (ms: number) =>
      new Promise<void>((resolve) => {
        retryTimer = setTimeout(resolve, ms);
      });

    void (async () => {
      let token = getToken() ?? (await refreshSession());
      let refreshedSinceOpen = false;
      let failures = 0;

      while (!ctrl.signal.aborted) {
        if (!token) {
          setFailed(true); // oturum yok/yenilenemedi — akış durur
          return;
        }
        try {
          const res = await fetch(url, {
            headers: { Authorization: `Bearer ${token}`, Accept: 'text/event-stream' },
            signal: ctrl.signal,
          });
          if (res.status === 401 && !refreshedSinceOpen) {
            refreshedSinceOpen = true;
            token = await refreshSession();
            continue; // yeni token'la hemen tekrar dene
          }
          const isStream = res.headers.get('content-type')?.includes('text/event-stream');
          if (!res.ok || !isStream || !res.body) {
            if (res.status >= 400 && res.status < 500 && res.status !== 408 && res.status !== 429) {
              throw new FatalStreamError();
            }
            throw new Error(`stream open failed: ${res.status}`);
          }

          failures = 0;
          refreshedSinceOpen = false;
          setConnected(true);
          setFailed(false);

          await readEvents(res.body, (raw) => {
            if (!raw) return;
            try {
              setData(JSON.parse(raw) as T);
            } catch {
              // hatalı payload'ı yoksay
            }
          });

          // Sunucu akışı kapattı (azami ömür) — kısa bir aradan sonra yeniden bağlan.
          setConnected(false);
          await wait(BASE_RETRY_MS);
        } catch (err) {
          if (ctrl.signal.aborted) return;
          setConnected(false);
          if (err instanceof FatalStreamError) {
            setFailed(true);
            return;
          }
          failures += 1;
          if (failures >= FAILURES_BEFORE_FALLBACK) setFailed(true);
          await wait(Math.min(MAX_RETRY_MS, BASE_RETRY_MS * 2 ** (failures - 1)));
        }
      }
    })();

    return () => {
      ctrl.abort();
      clearTimeout(retryTimer);
      setConnected(false);
      setFailed(false);
    };
  }, [url, active, getToken, refreshSession]);

  return { data, connected, failed };
}
