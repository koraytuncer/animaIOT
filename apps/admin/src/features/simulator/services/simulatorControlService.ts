/**
 * Simulator kontrol sunucusu (apps/simulator `serve`) ile konusan istemci.
 * animaIOT API'sinden bagimsizdir — dogrudan kontrol sunucusuna (localhost:3005) gider.
 */

import { useAuthStore } from '@/store/authStore';

// Dev'de kontrol sunucusu ayri portta (vite proxy'si /sim'i tasimaz) — mutlak adres.
// Prod'da bos birakilir: istekler admin ile ayni origin'e gider, Caddy /sim/* yolunu
// simulator servisine proxy'ler (apps/admin/Caddyfile). VITE_SIM_CONTROL_URL verilirse
// her iki durumda da o kazanir.
const BASE_URL =
  import.meta.env.VITE_SIM_CONTROL_URL ?? (import.meta.env.DEV ? 'http://localhost:3005' : '');
const TOKEN = import.meta.env.VITE_SIM_CONTROL_TOKEN as string | undefined;

export interface SimDeviceStatus {
  deviceCode: string;
  scenario: string;
  running: boolean;
  lastTelemetryAt: string | null;
  firmwareVersion: string;
  hardwareType: string;
}

export interface ProvisionResult {
  created: { deviceCode: string; hardwareType: string; firmwareVersion: string }[];
  total: number;
}

export interface ProvisionPayload {
  prefix?: string;
  batch?: string;
  count?: number;
  hw?: string;
  partnerId?: string;
}

async function request<T>(
  path: string,
  method: 'GET' | 'POST',
  body?: unknown,
  forwardAdminToken = false,
): Promise<T> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (TOKEN) headers['X-Sim-Token'] = TOKEN;
  // Provision icin admin'in mevcut oturum token'ini ilet (simulator ayri login yapmasin)
  if (forwardAdminToken) {
    const adminToken = useAuthStore.getState().accessToken;
    if (adminToken) headers['Authorization'] = `Bearer ${adminToken}`;
  }

  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) {
    let message = `Kontrol sunucusu hatasi (${res.status})`;
    try {
      const data = await res.json();
      if (data?.error) message = data.error;
    } catch {
      // yut
    }
    throw new Error(message);
  }

  return res.json() as Promise<T>;
}

export const simulatorControlService = {
  getStatus: () => request<{ devices: SimDeviceStatus[] }>('/sim/status', 'GET'),
  provision: (payload: ProvisionPayload) =>
    request<ProvisionResult>('/sim/provision', 'POST', payload, true),
  start: (deviceCodes?: string[]) =>
    request<{ ok: boolean; devices: SimDeviceStatus[] }>('/sim/start', 'POST', { deviceCodes }),
  stop: (deviceCodes?: string[]) =>
    request<{ ok: boolean; devices: SimDeviceStatus[] }>('/sim/stop', 'POST', { deviceCodes }),
  setScenario: (deviceCode: string, scenario: string) =>
    request<{ ok: boolean }>('/sim/scenario', 'POST', { deviceCode, scenario }),
  remove: (deviceCodes: string[]) =>
    request<{ ok: boolean; devices: SimDeviceStatus[] }>('/sim/remove', 'POST', { deviceCodes }),
  clear: () => request<{ ok: boolean; devices: SimDeviceStatus[] }>('/sim/clear', 'POST'),
};

export const SIM_SCENARIOS = [
  'normal',
  'fever',
  'low-battery',
  'cover-open',
  'offline',
  'ota-fail',
  'flappy',
] as const;

export type SimScenario = (typeof SIM_SCENARIOS)[number];
