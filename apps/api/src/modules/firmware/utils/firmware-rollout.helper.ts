import { Model, Types } from 'mongoose';
import { DeviceDocument } from '../../devices/device.schema';
import { FirmwareVersion, FirmwareVersionDocument } from '../schemas/firmware-version.schema';
import { RolloutTarget } from '../schemas/firmware-rollout.schema';
import {
  FirmwareRolloutInput,
  FirmwareUpdateStatuses,
  type FirmwareUpdateStatus,
  isOtaUpdatePolicy,
  RolloutScheduleTypes,
  type RolloutScheduleType,
  RolloutTargetInput,
  RolloutTargetTypes,
  type RolloutTargetType,
} from '../schemas/firmware-rollout.constants';

export type { FirmwareRolloutInput, RolloutTargetInput } from '../schemas/firmware-rollout.constants';

export interface ResolvedRolloutTarget {
  targetType: RolloutTargetType;
  target?: RolloutTarget;
}

function toObjectIds(ids: string[] | undefined): Types.ObjectId[] | undefined {
  return ids?.map((id) => new Types.ObjectId(id));
}

function normalizeTargetDto(target?: RolloutTargetInput): RolloutTarget | undefined {
  if (!target) return undefined;
  return {
    deviceIds: toObjectIds(target.deviceIds),
    firmIds: toObjectIds(target.firmIds),
    hardwareType: target.hardwareType,
    configProfileId: target.configProfileId
      ? new Types.ObjectId(target.configProfileId)
      : undefined,
    deviceGroupId: target.deviceGroupId
      ? new Types.ObjectId(target.deviceGroupId)
      : undefined,
  };
}

export function resolveRolloutTarget(dto: FirmwareRolloutInput): ResolvedRolloutTarget {
  if (dto.targetType) {
    return { targetType: dto.targetType, target: normalizeTargetDto(dto.target) };
  }

  if (dto.targetDeviceIds?.length) {
    return {
      targetType: RolloutTargetTypes.Devices,
      target: { deviceIds: dto.targetDeviceIds.map((id) => new Types.ObjectId(id)) },
    };
  }

  if (dto.targetFirmIds?.length) {
    return {
      targetType: RolloutTargetTypes.Firms,
      target: { firmIds: dto.targetFirmIds.map((id) => new Types.ObjectId(id)) },
    };
  }

  return { targetType: RolloutTargetTypes.Devices, target: {} };
}

export async function resolveTargetDeviceIds(
  deviceModel: Model<DeviceDocument>,
  resolved: ResolvedRolloutTarget,
  legacyFirmIds?: Types.ObjectId[],
  legacyDeviceIds?: Types.ObjectId[],
  deviceGroupDeviceIds?: Types.ObjectId[],
): Promise<Types.ObjectId[]> {
  const filter: Record<string, unknown> = {};

  switch (resolved.targetType) {
    case RolloutTargetTypes.All:
      break;
    case RolloutTargetTypes.Devices: {
      const ids =
        resolved.target?.deviceIds?.map(String) ??
        legacyDeviceIds?.map(String) ??
        [];
      if (!ids.length) return [];
      return ids.map((id) => new Types.ObjectId(id));
    }
    case RolloutTargetTypes.Firms: {
      const firmIds =
        resolved.target?.firmIds?.map(String) ??
        legacyFirmIds?.map(String) ??
        [];
      if (!firmIds.length) return [];
      filter.assignedToFirmId = { $in: firmIds.map((id) => new Types.ObjectId(id)) };
      break;
    }
    case RolloutTargetTypes.HardwareType:
      if (!resolved.target?.hardwareType) return [];
      filter.hardwareType = resolved.target.hardwareType;
      break;
    case RolloutTargetTypes.ConfigProfile:
      if (!resolved.target?.configProfileId) return [];
      filter.configProfileId = resolved.target.configProfileId;
      break;
    case RolloutTargetTypes.DeviceGroup:
      if (deviceGroupDeviceIds?.length) {
        return deviceGroupDeviceIds;
      }
      return [];
    default:
      return [];
  }

  const devices = await deviceModel.find(filter).select('_id').lean();
  return devices.map((d) => d._id);
}

export function isFirmwareHardwareCompatible(
  deviceHw: string | undefined,
  firmware: Pick<FirmwareVersion, 'hardwareType' | 'supportedHardware'>,
): boolean {
  if (!deviceHw) return true;
  if (firmware.supportedHardware?.length) {
    return firmware.supportedHardware.includes(deviceHw);
  }
  return firmware.hardwareType === deviceHw;
}

export function isBootloaderCompatible(
  deviceBootloader: string | undefined,
  minimumBootloader: string | undefined,
): boolean {
  if (!minimumBootloader) return true;
  if (!deviceBootloader) return false;
  return compareSemver(deviceBootloader, minimumBootloader) >= 0;
}

function compareSemver(a: string, b: string): number {
  const pa = a.split('.').map((n) => parseInt(n, 10) || 0);
  const pb = b.split('.').map((n) => parseInt(n, 10) || 0);
  for (let i = 0; i < 3; i++) {
    const diff = (pa[i] ?? 0) - (pb[i] ?? 0);
    if (diff !== 0) return diff;
  }
  return 0;
}

export function filterOtaEligibleDevices(
  devices: DeviceDocument[],
  firmware: FirmwareVersionDocument,
  firmwareChannel: string,
): DeviceDocument[] {
  return devices.filter((device) => {
    const d = device as {
      updatePolicy: string;
      hardwareType?: string;
      bootloaderVersion?: string;
      updateChannel?: string;
      configSource?: string;
      configProfileId?: { updatePolicy?: string; updateChannel?: string } | Types.ObjectId | null;
    };

    // Profil override'ini coz — cihaz configSource='profile' ise efektif politika/kanal
    // profilden gelir (OTA check endpoint'iyle ayni kural; ham device.updatePolicy Manuel kalabilir).
    const profile =
      d.configSource === 'profile' &&
      d.configProfileId &&
      typeof d.configProfileId === 'object' &&
      'updatePolicy' in d.configProfileId
        ? (d.configProfileId as { updatePolicy?: string; updateChannel?: string })
        : null;
    const updatePolicy = profile?.updatePolicy ?? d.updatePolicy;
    const updateChannel = profile?.updateChannel ?? d.updateChannel;

    if (!isOtaUpdatePolicy(updatePolicy as never)) return false;
    if (!isFirmwareHardwareCompatible(d.hardwareType, firmware)) return false;
    if (!isBootloaderCompatible(d.bootloaderVersion, firmware.minimumBootloader)) {
      return false;
    }
    if (updateChannel && updateChannel !== firmwareChannel) return false;
    return true;
  });
}

export function isRolloutDue(scheduleType: RolloutScheduleType, scheduledAt?: Date): boolean {
  if (scheduleType === RolloutScheduleTypes.Scheduled && scheduledAt) {
    return scheduledAt.getTime() <= Date.now();
  }
  return scheduleType === RolloutScheduleTypes.Immediate;
}

export const ACTIVE_UPDATE_STATUSES: FirmwareUpdateStatus[] = [
  FirmwareUpdateStatuses.Pending,
  FirmwareUpdateStatuses.InProgress,
];

export const MAX_OTA_ATTEMPTS = 3;
