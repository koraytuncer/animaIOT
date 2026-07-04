/** Telemetri alarm eşikleri — backend AlarmThresholds ile birebir aynı. */
export interface AlarmThresholds {
  bodyTemperatureMin: number;
  bodyTemperatureMax: number;
  heartRateMin: number;
  heartRateMax: number;
  batteryMin: number;
  coverOpenAlert: boolean;
}

/**
 * Firma alarm kuralı — inherited=true ise sistem varsayılanı miras alınıyor demektir.
 * coverOpenAlert ve enabled salt okunurdur (idari karar, admin panelinden yönetilir);
 * firma sadece sayısal eşikleri günceller.
 */
export interface FirmaAlarmRule {
  thresholds: AlarmThresholds;
  enabled: boolean;
  inherited: boolean;
}
