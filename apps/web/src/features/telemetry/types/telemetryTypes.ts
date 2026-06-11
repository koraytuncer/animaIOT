export interface TelemetryMetrics {
  batteryLevel: number;
  animalActivity: number;
  bodyTemperature: number;
  heartRate: number;
  bloodOxygenLevel: number;
  ruminationActivity: number;
  coverOpen: boolean;
}

export interface TelemetryDeviceInfo {
  ip: string;
  wifiVersion: string;
  ssid: string;
}

export interface Telemetry {
  _id: string;
  deviceId: string;
  timestamp: string;
  metrics: TelemetryMetrics;
  deviceInfo: TelemetryDeviceInfo;
}
