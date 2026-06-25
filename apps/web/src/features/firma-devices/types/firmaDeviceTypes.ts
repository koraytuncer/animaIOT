import type { DeviceStatus, DeviceProtocol } from '@repo/types';

export interface FirmaDevice {
  _id: string;
  deviceCode: string;
  status: DeviceStatus;
  lastSeenAt?: string;
  firmwareVersion?: string;
  protocol?: DeviceProtocol;
}

export interface DeviceTelemetry {
  bodyTemperature: number;
  heartRate: number;
  bloodOxygen: number;
  activity: number;
  rumination: number;
  stepCount: number;
  batteryLevel: number;
  signalStrength: number;
  updatedAt: string;
}

export interface DeviceTelemetryPoint {
  date: string;
  bodyTemperature: number;
  heartRate: number;
  bloodOxygen: number;
  activity: number;
  rumination: number;
}

export interface FirmaDeviceDetail {
  device: FirmaDevice;
  telemetry: DeviceTelemetry;
  history: DeviceTelemetryPoint[];
}
