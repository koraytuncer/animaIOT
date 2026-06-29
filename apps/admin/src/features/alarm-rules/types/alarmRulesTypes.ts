export interface AlarmThresholds {
  temperatureMin: number;
  temperatureMax: number;
  humidityMin: number;
  humidityMax: number;
  batteryMin: number;
}

export interface SystemAlarmRule {
  _id: string;
  scope: 'system' | 'farm' | 'device';
  thresholds: AlarmThresholds;
  enabled: boolean;
}
