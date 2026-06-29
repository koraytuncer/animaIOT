import type { FirmwareUpdateStatus } from '@repo/types';

export interface FirmwareVersion {
  _id: string;
  version: string;
  hardwareType: string;
  fileName: string;
  fileSize: number;
  checksum: string;
  storageKey: string;
  description?: string;
  createdAt: string;
  updatedAt: string;
}

export interface FirmwareRollout {
  _id: string;
  firmwareId: string;
  firmwareVersion: string;
  targetFirmIds?: string[];
  targetDeviceIds?: string[];
  scheduledAt?: string;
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
  fromVersion: string;
  toVersion: string;
  status: FirmwareUpdateStatus;
  errorMessage?: string;
  startedAt: string;
  completedAt?: string;
}

export interface FirmwareDetail {
  firmware: FirmwareVersion;
  rollouts: FirmwareRollout[];
  history: FirmwareUpdateRecord[];
}
