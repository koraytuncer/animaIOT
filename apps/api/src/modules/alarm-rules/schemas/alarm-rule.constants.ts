export const ALARM_RULE_SCOPE_VALUES = ['system', 'partner', 'farm', 'device'] as const;

export type AlarmRuleScope = (typeof ALARM_RULE_SCOPE_VALUES)[number];

export const AlarmRuleScopes = {
  System: 'system',
  Partner: 'partner',
  Farm: 'farm',
  Device: 'device',
} as const satisfies Record<string, AlarmRuleScope>;

export interface AlarmThresholds {
  bodyTemperatureMin: number;
  bodyTemperatureMax: number;
  heartRateMin: number;
  heartRateMax: number;
  batteryMin: number;
  coverOpenAlert: boolean;
}

export const DEFAULT_ALARM_THRESHOLDS: AlarmThresholds = {
  bodyTemperatureMin: 37.0,
  bodyTemperatureMax: 39.7,
  heartRateMin: 48,
  heartRateMax: 100,
  batteryMin: 15,
  coverOpenAlert: true,
};
