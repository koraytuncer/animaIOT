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
 * Partner alarm kuralı — inherited=true ise sistem varsayılanı miras alınıyor demektir.
 * coverOpenAlert ve enabled salt okunurdur (idari karar, admin panelinden yönetilir);
 * partner sadece sayısal eşikleri günceller.
 */
export interface PartnerAlarmRule {
  thresholds: AlarmThresholds;
  enabled: boolean;
  inherited: boolean;
}
