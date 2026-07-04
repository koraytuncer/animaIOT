import * as fs from 'fs';
import * as path from 'path';

export interface DeviceState {
  deviceCode: string;
  deviceSecret: string;
  hardwareType: string;
  firmwareVersion: string;
  /** Son atanan senaryo (devices.json'da kalici, run/serve baslangicinda uygulanir). */
  scenario?: string;
}

const STATE_FILE = path.join(process.cwd(), 'devices.json');

export function saveDevices(devices: DeviceState[]): void {
  fs.writeFileSync(STATE_FILE, JSON.stringify(devices, null, 2), 'utf-8');
}

export function loadDevices(): DeviceState[] {
  if (!fs.existsSync(STATE_FILE)) {
    return [];
  }
  try {
    const raw = fs.readFileSync(STATE_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch {
    return [];
  }
}
