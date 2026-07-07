import type {
  DeviceStatus,
  DeviceProtocol,
  DeviceTargetType,
  UpdatePolicy,
  UpdateChannel,
} from '@repo/types';

export interface PartnerDevice {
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
  configProfileName?: string | null;
}

export interface DeviceTelemetry {
  bodyTemperature: number;
  heartRate: number;
  bloodOxygen: number;
  activity: number;
  rumination: number;
  batteryLevel: number;
  /** Gercek cihazlarin hepsi RSSI raporlamayabilir. */
  signalStrength: number | null;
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
  signalStrength: number | null;
}

export interface PartnerDeviceDetail {
  device: PartnerDevice;
  /** Cihaz henuz telemetri gondermediyse null — sahte veri gosterilmez. */
  telemetry: DeviceTelemetry | null;
  history: DeviceTelemetryPoint[];
}
