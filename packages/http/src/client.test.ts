import axios, {
  AxiosError,
  AxiosHeaders,
  type AxiosAdapter,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from 'axios';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AUTH_ROUTES, AUTH_SESSION_HEADER, LANG_HEADER } from '@repo/types';
import { createHttpClient, type CreateHttpClientOptions, type SessionTransport } from './client';

type Handler = (config: InternalAxiosRequestConfig) => Promise<AxiosResponse>;

const originalAdapter = axios.defaults.adapter;
let handler: Handler;
let requests: InternalAxiosRequestConfig[];

/** Hem sarılı istemci hem de refresh'in kullandığı düz `axios.post` bu adaptörden geçer. */
const mockAdapter: AxiosAdapter = (config) => {
  // Retry aynı config nesnesini değiştirerek tekrar gönderir — o anki başlıkların kopyası saklanır.
  requests.push({ ...config, headers: new AxiosHeaders(config.headers) });
  return handler(config);
};

function reply(config: InternalAxiosRequestConfig, status: number, data: unknown = {}) {
  const response: AxiosResponse = {
    data,
    status,
    statusText: String(status),
    headers: {},
    config,
    request: {},
  };
  if (status >= 200 && status < 300) return Promise.resolve(response);
  return Promise.reject(
    new AxiosError(`Request failed with status code ${status}`, 'ERR_BAD_RESPONSE', config, {}, response),
  );
}

function networkError(config: InternalAxiosRequestConfig) {
  return Promise.reject(new AxiosError('Network Error', AxiosError.ERR_NETWORK, config, {}));
}

const isRefresh = (config: InternalAxiosRequestConfig) => !!config.url?.endsWith(AUTH_ROUTES.refresh);
const bearer = (config: InternalAxiosRequestConfig) =>
  AxiosHeaders.from(config.headers).get('Authorization');
const apiRequests = () => requests.filter((r) => !isRefresh(r));
const refreshRequests = () => requests.filter(isRefresh);

/** Yalnızca `fresh-access` token'ını kabul eden korumalı uç + verilen refresh davranışı. */
function serve(onRefresh: Handler) {
  handler = (config) => {
    if (isRefresh(config)) return onRefresh(config);
    if (bearer(config) === 'Bearer fresh-access') {
      return reply(config, 200, { success: true, data: { ok: true } });
    }
    return reply(config, 401, { success: false, message: 'Unauthorized' });
  };
}

const refreshOk: Handler = (config) =>
  reply(config, 200, {
    success: true,
    data: { access_token: 'fresh-access', refresh_token: 'fresh-refresh' },
  });

function createBodyClient(overrides: Partial<CreateHttpClientOptions> = {}) {
  const tokens = { access: 'stale-access' as string | null, refresh: 'old-refresh' as string | null };
  const transport: SessionTransport = {
    mode: 'body',
    getRefreshToken: () => tokens.refresh,
    setTokens: vi.fn((access: string, refresh: string) => {
      tokens.access = access;
      tokens.refresh = refresh;
    }),
  };
  const options = {
    baseURL: '/api',
    getAccessToken: () => tokens.access,
    transport,
    clearSession: vi.fn(),
    onUnauthorized: vi.fn(),
    getLang: () => 'tr',
    notify: vi.fn(),
    getFallbackErrorMessage: () => 'fallback',
    getNetworkErrorMessage: () => 'network',
    ...overrides,
  } satisfies CreateHttpClientOptions;
  return { client: createHttpClient(options), options, transport, tokens };
}

beforeEach(() => {
  requests = [];
  handler = (config) => reply(config, 200, { success: true, data: null });
  axios.defaults.adapter = mockAdapter;
});

afterEach(() => {
  axios.defaults.adapter = originalAdapter;
});

describe('createHttpClient — istek/yanıt', () => {
  it('Bearer token ve x-lang başlığını ekler, zarfı açar', async () => {
    handler = (config) => reply(config, 200, { success: true, data: { id: 1 } });
    const { client } = createBodyClient({ getAccessToken: () => 'abc' });

    const res = await client.get('/farms');

    expect(res.data).toEqual({ id: 1 });
    const headers = AxiosHeaders.from(requests[0].headers);
    expect(headers.get('Authorization')).toBe('Bearer abc');
    expect(headers.get(LANG_HEADER)).toBe('tr');
  });

  it('başarılı mutasyonda API mesajını bildirir; silentSuccess bastırır', async () => {
    handler = (config) => reply(config, 200, { success: true, message: 'Kaydedildi', data: null });
    const { client, options } = createBodyClient();

    await client.post('/farms', {});
    await client.post('/farms', {}, { silentSuccess: true });

    expect(options.notify).toHaveBeenCalledTimes(1);
    expect(options.notify).toHaveBeenCalledWith('success', 'Kaydedildi');
  });

  it('GET hatası bildirilmez, mutasyon hatası sunucu mesajıyla bildirilir', async () => {
    handler = (config) => reply(config, 400, { success: false, message: 'Geçersiz' });
    const { client, options } = createBodyClient();

    await expect(client.get('/farms')).rejects.toBeInstanceOf(AxiosError);
    expect(options.notify).not.toHaveBeenCalled();

    await expect(client.post('/farms', {})).rejects.toBeInstanceOf(AxiosError);
    expect(options.notify).toHaveBeenCalledWith('error', 'Geçersiz', 'http-error:Geçersiz');
  });
});

describe('createHttpClient — 401 ve sessiz refresh (gövde modu)', () => {
  it('401 sonrası refresh token gövdede gönderilir, token döner ve istek tekrarlanır', async () => {
    serve(refreshOk);
    const { client, options, transport } = createBodyClient();

    const res = await client.get('/farms');

    expect(res.data).toEqual({ ok: true });
    expect(refreshRequests()).toHaveLength(1);
    expect(JSON.parse(refreshRequests()[0].data as string)).toEqual({ refresh_token: 'old-refresh' });
    expect(transport.mode === 'body' && transport.setTokens).toHaveBeenCalledWith(
      'fresh-access',
      'fresh-refresh',
    );
    expect(apiRequests().map(bearer)).toEqual(['Bearer stale-access', 'Bearer fresh-access']);
    expect(options.clearSession).not.toHaveBeenCalled();
  });

  it('eşzamanlı 401lerde tek bir refresh isteği paylaşılır', async () => {
    serve(refreshOk);
    const { client } = createBodyClient();

    const results = await Promise.all([client.get('/a'), client.get('/b'), client.get('/c')]);

    expect(results.map((r) => r.data)).toEqual([{ ok: true }, { ok: true }, { ok: true }]);
    expect(refreshRequests()).toHaveLength(1);
  });

  it.each([401, 403])('sunucu refresh’i %i ile reddederse oturum kapanır', async (status) => {
    serve((config) => reply(config, status, { success: false }));
    const { client, options } = createBodyClient();

    await expect(client.get('/farms')).rejects.toBeInstanceOf(AxiosError);

    expect(options.clearSession).toHaveBeenCalledTimes(1);
    expect(options.onUnauthorized).toHaveBeenCalledTimes(1);
  });

  it.each([429, 500, 503])('refresh %i dönerse oturum korunur', async (status) => {
    serve((config) => reply(config, status, { success: false }));
    const { client, options } = createBodyClient();

    await expect(client.get('/farms')).rejects.toBeInstanceOf(AxiosError);

    expect(options.clearSession).not.toHaveBeenCalled();
    expect(options.onUnauthorized).not.toHaveBeenCalled();
  });

  it('refresh ağ hatası alırsa oturum korunur', async () => {
    serve(networkError);
    const { client, options } = createBodyClient();

    await expect(client.get('/farms')).rejects.toBeInstanceOf(AxiosError);

    expect(options.clearSession).not.toHaveBeenCalled();
  });

  it('yenilenmiş token da reddedilirse oturum kapanır (sonsuz döngü yok)', async () => {
    handler = (config) =>
      isRefresh(config) ? refreshOk(config) : reply(config, 401, { success: false });
    const { client, options } = createBodyClient();

    await expect(client.get('/farms')).rejects.toBeInstanceOf(AxiosError);

    expect(refreshRequests()).toHaveLength(1);
    expect(apiRequests()).toHaveLength(2);
    expect(options.clearSession).toHaveBeenCalledTimes(1);
  });

  it('refresh token yoksa istek atılmadan oturum kapanır', async () => {
    serve(refreshOk);
    const { client, options, tokens } = createBodyClient();
    tokens.refresh = null;

    await expect(client.get('/farms')).rejects.toBeInstanceOf(AxiosError);

    expect(refreshRequests()).toHaveLength(0);
    expect(options.clearSession).toHaveBeenCalledTimes(1);
  });

  it('giriş uçlarındaki 401 refresh tetiklemez (yanlış parola)', async () => {
    serve(refreshOk);
    const { client, options } = createBodyClient();

    await expect(client.post(AUTH_ROUTES.login, {})).rejects.toBeInstanceOf(AxiosError);

    expect(refreshRequests()).toHaveLength(0);
    expect(options.clearSession).not.toHaveBeenCalled();
  });
});

describe('createHttpClient — cookie modu (web/admin)', () => {
  function createCookieClient(hasSession: boolean) {
    let accessToken: string | null = null;
    const setAccessToken = vi.fn((token: string) => {
      accessToken = token;
    });
    const options = {
      baseURL: '/api',
      getAccessToken: () => accessToken,
      transport: { mode: 'cookie', session: 'admin', hasSession: () => hasSession, setAccessToken },
      clearSession: vi.fn(),
      onUnauthorized: vi.fn(),
      getLang: () => 'tr',
      getFallbackErrorMessage: () => 'fallback',
    } satisfies CreateHttpClientOptions;
    return { client: createHttpClient(options), options, setAccessToken };
  }

  it('bellekte token yokken ilk istekten önce cookie ile sessizce yenilenir', async () => {
    serve(refreshOk);
    const { client, setAccessToken } = createCookieClient(true);

    const res = await client.get('/farms');

    expect(res.data).toEqual({ ok: true });
    expect(setAccessToken).toHaveBeenCalledWith('fresh-access');
    // Garanti bir 401 turu atılmaz: tek API isteği, doğrudan yeni token ile.
    expect(apiRequests().map(bearer)).toEqual(['Bearer fresh-access']);

    const [refreshCall] = refreshRequests();
    expect(refreshCall.withCredentials).toBe(true);
    expect(AxiosHeaders.from(refreshCall.headers).get(AUTH_SESSION_HEADER)).toBe('admin');
    expect(JSON.parse(refreshCall.data as string)).toEqual({});
  });

  it('kalıcı profil (oturum) yoksa refresh denenmez', async () => {
    serve(refreshOk);
    const { client, options } = createCookieClient(false);

    await expect(client.get('/farms')).rejects.toBeInstanceOf(AxiosError);

    expect(refreshRequests()).toHaveLength(0);
    expect(options.clearSession).toHaveBeenCalledTimes(1);
  });

  it('refreshSession geçici hatada null döner ama oturumu kapatmaz', async () => {
    serve((config) => reply(config, 503));
    const { client, options } = createCookieClient(true);

    await expect(client.refreshSession()).resolves.toBeNull();

    expect(options.clearSession).not.toHaveBeenCalled();
  });

  it('refreshSession reddedilen refresh’te oturumu kapatır', async () => {
    serve((config) => reply(config, 401));
    const { client, options } = createCookieClient(true);

    await expect(client.refreshSession()).resolves.toBeNull();

    expect(options.clearSession).toHaveBeenCalledTimes(1);
  });
});
