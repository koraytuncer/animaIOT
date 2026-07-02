import type {
  DeviceStatus,
  DeviceProtocol,
  DeviceTargetType,
  UpdatePolicy,
  UpdateChannel,
} from '@repo/types';

export interface FirmaDevice {
  _id: string;
  deviceCode: string;
  status: DeviceStatus;
  lastSeenAt?: string;
  firmwareVersion?: string;
  bootloaderVersion?: string;
  hardwareType?: string;
  protocol?: DeviceProtocol;
  targetType?: DeviceTargetType;
  targetEndpoint?: string;
  intervalSec?: number;
  updatePolicy?: UpdatePolicy;
  updateChannel?: UpdateChannel;
  otaEnabled?: boolean;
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
  batteryLevel: number;
  signalStrength: number;
}

export interface FirmaDeviceDetail {
  device: FirmaDevice;
  telemetry: DeviceTelemetry;
  history: DeviceTelemetryPoint[];
}
