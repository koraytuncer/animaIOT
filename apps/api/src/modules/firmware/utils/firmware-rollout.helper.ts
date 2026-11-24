import { createHash } from 'crypto';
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
    partnerIds: toObjectIds(target.partnerIds),
    hardwareType: target.hardwareType,
    configProfileId: target.configProfileId
      ? new Types.ObjectId(target.configProfileId)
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

  if (dto.targetPartnerIds?.length) {
    return {
      targetType: RolloutTargetTypes.Partners,
      target: { partnerIds: dto.targetPartnerIds.map((id) => new Types.ObjectId(id)) },
    };
  }

  return { targetType: RolloutTargetTypes.Devices, target: {} };
}

export async function resolveTargetDeviceIds(
  deviceModel: Model<DeviceDocument>,
  resolved: ResolvedRolloutTarget,
  legacyPartnerIds?: Types.ObjectId[],
  legacyDeviceIds?: Types.ObjectId[],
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
    case RolloutTargetTypes.Partners: {
      const partnerIds =
        resolved.target?.partnerIds?.map(String) ??
        legacyPartnerIds?.map(String) ??
        [];
      if (!partnerIds.length) return [];
      filter.assignedToPartnerId = { $in: partnerIds.map((id) => new Types.ObjectId(id)) };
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
        ? (d.configProfileId)
        : null;
    const updatePolicy = profile?.updatePolicy ?? d.updatePolicy;
    const updateChannel = profile?.updateChannel ?? d.updateChannel;

    if (!isOtaUpdatePolicy(updatePolicy)) return false;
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

/**
 * Ack gelmeden izin verilen indirme sayisi. Flash sirasinda cokup hic ack gondermeyen
 * cihaz bu sayiya ulasinca kayit basarisiz sayilir (sonsuza kadar `update: true` almaz).
 */
export const MAX_OTA_DOWNLOADS = 5;

/** Bu donanimda zaten hedef surum calisiyorsa rollout'a dahil edilmez. */
export function isAlreadyOnVersion(
  device: { currentFirmwareVersion?: string },
  version: string,
): boolean {
  return device.currentFirmwareVersion === version;
}

/**
 * Kademeli (staged) rollout kohortu — deterministik.
 *
 * Cihazlar sha256(seed + deviceId) degerine gore siralanir ve ilk ceil(n * yuzde / 100)
 * tanesi secilir. Seed firmware kimligi oldugundan:
 *  - ayni firmware icin %10 kohortu, %50 kohortunun alt kumesidir (yuzdeyi artirmak
 *    yeni cihaz EKLER, mevcutlari degistirmez),
 *  - farkli firmware'lerde "kanarya" yuku hep ayni cihazlara binmez.
 * Uygun cihaz varsa ve yuzde > 0 ise en az bir cihaz secilir.
 */
export function selectRolloutCohort<T extends { _id: { toString(): string } }>(
  devices: T[],
  seed: string,
  percentage: number | undefined,
): T[] {
  const pct = percentage === undefined ? 100 : Math.min(100, Math.max(0, percentage));
  if (pct >= 100 || devices.length === 0) return devices;
  if (pct <= 0) return [];

  const count = Math.max(1, Math.ceil((devices.length * pct) / 100));
  return devices
    .map((device) => ({
      device,
      rank: createHash('sha256').update(`${seed}:${device._id.toString()}`).digest('hex'),
    }))
    .sort((a, b) => (a.rank < b.rank ? -1 : a.rank > b.rank ? 1 : 0))
    .slice(0, count)
    .map((entry) => entry.device);
}

export interface RolloutHaltInput {
  successCount: number;
  failedCount: number;
  /** Tamamlananlar icindeki hata orani esigi (%). 0 veya altı → otomatik durdurma kapali. */
  thresholdPercent: number;
  /** Durdurma icin gereken en az hata sayisi (tek bir hatayla %100 oran cikmasin). */
  minFailures: number;
}

/** Rollout hata orani esigini asti mi (otomatik durdurma karari). */
export function shouldHaltRollout(input: RolloutHaltInput): boolean {
  const { successCount, failedCount, thresholdPercent, minFailures } = input;
  if (thresholdPercent <= 0) return false;
  if (failedCount < Math.max(1, minFailures)) return false;
  const completed = successCount + failedCount;
  if (completed === 0) return false;
  return (failedCount / completed) * 100 >= thresholdPercent;
}
