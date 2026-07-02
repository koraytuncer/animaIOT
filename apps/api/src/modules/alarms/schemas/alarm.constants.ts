import { AlarmType as SharedAlarmType, AlarmStatus as SharedAlarmStatus } from '@repo/types';

export const AlarmType = {
  HighTemperature: 'high_temperature',
  LowTemperature: 'low_temperature',
  HighHeartRate: 'high_heart_rate',
  LowHeartRate: 'low_heart_rate',
  LowBattery: 'low_battery',
  CoverOpen: 'cover_open',
} as const;

export type AlarmType = SharedAlarmType;

export const ALARM_TYPE_VALUES = [
  'high_temperature',
  'low_temperature',
  'high_heart_rate',
  'low_heart_rate',
  'low_battery',
  'cover_open',
] as const;

export const AlarmStatus = {
  Active: 'active',
  Resolved: 'resolved',
} as const;

export type AlarmStatus = SharedAlarmStatus;

export const ALARM_STATUS_VALUES = ['active', 'resolved'] as const;
