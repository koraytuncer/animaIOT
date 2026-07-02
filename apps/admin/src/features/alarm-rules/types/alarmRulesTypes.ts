export interface AlarmThresholds {
  bodyTemperatureMin: number;
  bodyTemperatureMax: number;
  heartRateMin: number;
  heartRateMax: number;
  batteryMin: number;
  coverOpenAlert: boolean;
}

export interface SystemAlarmRule {
  _id: string;
  scope: 'system' | 'farm' | 'device';
  thresholds: AlarmThresholds;
  enabled: boolean;
}
