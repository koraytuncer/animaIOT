import type { FirmwareUpdateStatus, UpdateChannel } from '@repo/types';

export interface FirmwareVersion {
  _id: string;
  version: string;
  hardwareType: string;
  supportedHardware: string[];
  fileName: string;
  fileSize: number;
  checksum: string;
  storageKey: string;
  releaseNote?: string;
  channel: UpdateChannel;
  createdAt: string;
  updatedAt: string;
}

export interface FirmwareRollout {
  _id: string;
  firmwareId: string;
  firmwareVersion: string;
  targetType: string;
  targetPartnerIds?: string[];
  targetDeviceIds?: string[];
  scheduleType: string;
  scheduledAt?: string;
  startedAt?: string;
  finishedAt?: string;
  percentage?: number;
  status: FirmwareUpdateStatus;
  totalDevices: number;
  successCount: number;
  failedCount: number;
  createdAt: string;
}

export interface FirmwareUpdateRecord {
  _id: string;
  deviceId: string;
  deviceCode: string;
  firmwareId: string;
  rolloutId?: string;
  fromVersion: string;
  toVersion: string;
  status: FirmwareUpdateStatus;
  attempt: number;
  errorMessage?: string;
  startedAt: string;
  completedAt?: string;
}

export interface RolloutDetail {
  rollout: FirmwareRollout;
  records: FirmwareUpdateRecord[];
}

export interface FirmwareDetail {
  firmware: FirmwareVersion;
  rollouts: FirmwareRollout[];
  history: FirmwareUpdateRecord[];
}

