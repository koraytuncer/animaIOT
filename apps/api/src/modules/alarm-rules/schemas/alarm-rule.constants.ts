export const ALARM_RULE_SCOPE_VALUES = ['system', 'farm', 'device'] as const;

export type AlarmRuleScope = (typeof ALARM_RULE_SCOPE_VALUES)[number];

export const AlarmRuleScopes = {
  System: 'system',
  Farm: 'farm',
  Device: 'device',
} as const satisfies Record<string, AlarmRuleScope>;

export interface AlarmThresholds {
  temperatureMin: number;
  temperatureMax: number;
  humidityMin: number;
  humidityMax: number;
  batteryMin: number;
}

export const DEFAULT_ALARM_THRESHOLDS: AlarmThresholds = {
  temperatureMin: -10,
  temperatureMax: 45,
  humidityMin: 20,
  humidityMax: 80,
  batteryMin: 15,
};
