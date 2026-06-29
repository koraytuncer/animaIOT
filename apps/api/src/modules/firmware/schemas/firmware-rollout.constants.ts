/**
 * Rollout / OTA enum sabitleri.
 * @repo/types ile ayni degerler — ESLint type cozumu icin yerel tanim.
 */
export const ROLLOUT_TARGET_TYPE_VALUES = [
  'devices',
  'firms',
  'hardware_type',
  'config_profile',
  'device_group',
  'all',
] as const;

export type RolloutTargetType = (typeof ROLLOUT_TARGET_TYPE_VALUES)[number];

export const RolloutTargetTypes = {
  Devices: 'devices',
  Firms: 'firms',
  HardwareType: 'hardware_type',
  ConfigProfile: 'config_profile',
  DeviceGroup: 'device_group',
  All: 'all',
} as const satisfies Record<string, RolloutTargetType>;

export const DEFAULT_ROLLOUT_TARGET_TYPE: RolloutTargetType = 'devices';

export const ROLLOUT_SCHEDULE_TYPE_VALUES = ['immediate', 'scheduled'] as const;

export type RolloutScheduleType = (typeof ROLLOUT_SCHEDULE_TYPE_VALUES)[number];

export const RolloutScheduleTypes = {
  Immediate: 'immediate',
  Scheduled: 'scheduled',
} as const satisfies Record<string, RolloutScheduleType>;

export const DEFAULT_ROLLOUT_SCHEDULE_TYPE: RolloutScheduleType = 'immediate';

export const FIRMWARE_UPDATE_STATUS_VALUES = [
  'pending',
  'in_progress',
  'success',
  'failed',
  'cancelled',
] as const;

export type FirmwareUpdateStatus = (typeof FIRMWARE_UPDATE_STATUS_VALUES)[number];

export const FirmwareUpdateStatuses = {
  Pending: 'pending',
  InProgress: 'in_progress',
  Success: 'success',
  Failed: 'failed',
  Cancelled: 'cancelled',
} as const satisfies Record<string, FirmwareUpdateStatus>;

export const DEFAULT_FIRMWARE_UPDATE_STATUS: FirmwareUpdateStatus = 'pending';

export function isOtaUpdatePolicy(policy: string): boolean {
  return policy === 'ota' || policy === 'force_ota';
}

export interface RolloutTargetInput {
  deviceIds?: string[];
  firmIds?: string[];
  hardwareType?: string;
  configProfileId?: string;
  deviceGroupId?: string;
}

export interface FirmwareRolloutInput {
  targetType?: RolloutTargetType;
  target?: RolloutTargetInput;
  targetDeviceIds?: string[];
  targetFirmIds?: string[];
}
