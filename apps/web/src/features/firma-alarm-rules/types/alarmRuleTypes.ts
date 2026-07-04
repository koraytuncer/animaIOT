/** Telemetri alarm eşikleri — backend AlarmThresholds ile birebir aynı. */
export interface AlarmThresholds {
  bodyTemperatureMin: number;
  bodyTemperatureMax: number;
  heartRateMin: number;
  heartRateMax: number;
  batteryMin: number;
  coverOpenAlert: boolean;
}

/** Firma alarm kuralı — inherited=true ise sistem varsayılanı miras alınıyor demektir. */
export interface FirmaAlarmRule {
  thresholds: AlarmThresholds;
  enabled: boolean;
  inherited: boolean;
}
