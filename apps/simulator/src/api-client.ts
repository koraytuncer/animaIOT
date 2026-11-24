import { Logger } from './logger.js';

export interface BootstrapResponse {
  intervalSec: number;
  protocol: string;
  targetType: string;
  targetEndpoint?: string;
  mqtt?: {
    host?: string;
    port?: number;
    topic?: string;
    username?: string;
    password?: string;
    qos?: number;
  };
  configHash: string;
}

/** API /ota/check yaniti — DUZ alanlar (ota.service.check ile birebir). */
export interface OtaCheckResponse {
  update: boolean;
  version?: string;
  firmwareId?: string;
  /** Indirme yolu — or. /ota/firmware/<id>/download */
  url?: string;
  sha256?: string;
  /** Dosya boyutu (bayt). */
  size?: number;
  forced?: boolean;
  attempt?: number;
  configHash: string;
}

export class ApiClient {
  private readonly logger = new Logger('ApiClient');
  private readonly apiUrl: string;

  constructor() {
    this.apiUrl = process.env.API_URL || 'http://localhost:3000/api';
  }

  async adminLogin(email: string, password: string): Promise<string> {
    const res = await fetch(`${this.apiUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Admin login failed: ${res.status} - ${errText}`);
    }
    const data = await res.json() as any;
    return data.access_token || data.data?.access_token;
  }

  async bulkCreateDevices(
    token: string,
    payload: {
      prefix: string;
      batchCode: string;
      count: number;
      assignedToPartnerId?: string;
      hardwareType?: string;
    },
  ): Promise<Array<{ deviceCode: string; deviceSecret: string; hardwareType?: string; firmwareVersion?: string }>> {
    const res = await fetch(`${this.apiUrl}/admin/devices/bulk`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Bulk device creation failed: ${res.status} - ${errText}`);
    }
    const json = (await res.json()) as {
      data?: {
        devices?: unknown[];
        issuedCredentials?: { deviceCode: string; deviceSecret: string; pairingCode: string }[];
        issuedSecrets?: { deviceCode: string; deviceSecret: string }[];
      };
    } & {
      devices?: unknown[];
      issuedCredentials?: { deviceCode: string; deviceSecret: string; pairingCode: string }[];
      issuedSecrets?: { deviceCode: string; deviceSecret: string }[];
    };

    const body = json.data ?? json;
    if (Array.isArray(body)) {
      return body as Array<{ deviceCode: string; deviceSecret: string; hardwareType?: string }>;
    }

    const devices = (body.devices ?? []) as Array<{
      deviceCode: string;
      deviceSecret?: string;
      hardwareType?: string;
      firmwareVersion?: string;
    }>;
    const credentials = body.issuedCredentials ?? [];
    const secretByCode = new Map(
      credentials.length > 0
        ? credentials.map((s) => [s.deviceCode, s.deviceSecret])
        : (body.issuedSecrets ?? []).map((s) => [s.deviceCode, s.deviceSecret]),
    );

    return devices.map((d) => ({
      ...d,
      deviceSecret: secretByCode.get(d.deviceCode) ?? d.deviceSecret ?? '',
    }));
  }

  async bootstrap(deviceCode: string, deviceSecret: string): Promise<BootstrapResponse> {
    const res = await fetch(`${this.apiUrl}/device-gateway/bootstrap`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ deviceCode, deviceSecret }),
    });
    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Device bootstrap failed: ${res.status} - ${errText}`);
    }
    const json = await res.json() as any;
    return json.data || json;
  }

  async sendTelemetry(
    deviceCode: string,
    deviceSecret: string,
    telemetry: any,
  ): Promise<{ ok: boolean; configHash: string; duplicate?: boolean }> {
    const res = await fetch(`${this.apiUrl}/device-gateway/telemetry`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        deviceCode,
        deviceSecret,
        ...telemetry,
      }),
    });
    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Telemetry ingest failed: ${res.status} - ${errText}`);
    }
    const json = await res.json() as any;
    return json.data || json;
  }

  async checkOta(
    deviceCode: string,
    deviceSecret: string,
    firmwareVersion: string,
    hardwareType: string,
  ): Promise<OtaCheckResponse> {
    const res = await fetch(`${this.apiUrl}/ota/check`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        deviceCode,
        deviceSecret,
        firmwareVersion,
        hardwareType,
      }),
    });
    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`OTA check failed: ${res.status} - ${errText}`);
    }
    const json = await res.json() as any;
    return json.data || json;
  }

  /**
   * Firmware indirir. Cihaz kimligi basliklarla gonderilir — sir URL'de tasinmaz
   * (URL'ler sunucu/proxy erisim loglarina yazilir).
   */
  async downloadFirmware(
    fileUrl: string,
    deviceCode: string,
    deviceSecret: string,
  ): Promise<Buffer> {
    // Goreli URL apiUrl (/api) tabanina eklenir — global prefix'i silme (404 olur)
    const url = fileUrl.startsWith('http')
      ? fileUrl
      : `${this.apiUrl.replace(/\/$/, '')}${fileUrl.startsWith('/') ? fileUrl : `/${fileUrl}`}`;

    const res = await fetch(url, {
      headers: {
        'x-device-code': deviceCode,
        'x-device-secret': deviceSecret,
      },
    });
    if (!res.ok) {
      throw new Error(`Firmware download failed: ${res.status}`);
    }
    return Buffer.from(await res.arrayBuffer());
  }

  async ackOta(
    deviceCode: string,
    deviceSecret: string,
    version: string,
    success: boolean,
    errorMessage?: string,
  ): Promise<void> {
    const res = await fetch(`${this.apiUrl}/ota/ack`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ deviceCode, deviceSecret, version, success, errorMessage }),
    });
    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`OTA ack failed: ${res.status} - ${errText}`);
    }
  }
}
