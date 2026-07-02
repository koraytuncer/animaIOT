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

export interface OtaCheckResponse {
  update: boolean;
  firmware?: {
    id: string;
    version: string;
    fileUrl: string;
    checksum: string;
  };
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
      assignedToFirmId?: string;
      hardwareType?: string;
    },
  ): Promise<any[]> {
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
    const json = await res.json() as any;
    // NestJS response-message interceptor wrapper may wrap the output as { data: [...] } or direct
    return Array.isArray(json) ? json : (json.data || []);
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
  ): Promise<{ ok: boolean; configHash: string }> {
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

  async downloadFirmware(fileUrl: string): Promise<string> {
    // URL or relative URL? If URL starts with http, use it directly, else prepend base URL
    const url = fileUrl.startsWith('http')
      ? fileUrl
      : `${this.apiUrl.replace('/api', '')}${fileUrl}`;
    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`Firmware download failed: ${res.status}`);
    }
    // We just return dummy mock firmware content or check the sha256 checksum
    const text = await res.text();
    return text;
  }

  async ackOta(
    deviceCode: string,
    deviceSecret: string,
    updateRecordId: string,
    success: boolean,
    errorMessage?: string,
  ): Promise<void> {
    const res = await fetch(`${this.apiUrl}/ota/ack`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        deviceCode,
        deviceSecret,
        updateRecordId,
        success,
        errorMessage,
      }),
    });
    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`OTA ack failed: ${res.status} - ${errText}`);
    }
  }
}
