import { createHash } from 'crypto';
import { Model, Types } from 'mongoose';
import { DeviceDocument } from '../../devices/device.schema';
import { FirmwareVersionDocument } from '../schemas/firmware-version.schema';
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

/** Donanim uyumu icin gereken firmware alanlari (dokuman veya lean nesne). */
export interface FirmwareHardwareInfo {
  hardwareType: string;
  supportedHardware?: string[];
}

export function isFirmwareHardwareCompatible(
  deviceHw: string | undefined,
  firmware: FirmwareHardwareInfo,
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

// ---------------------------------------------------------------------------
// Geri donus (rollback)
// ---------------------------------------------------------------------------

/**
 * Cihaz yeni firmware'i aldi veya almaya calisti mi? Basariyla sonuclanan kayitlar ile en az
 * bir kez indirilmis kayitlar (basarisiz ack, durdurma aninda flash ediliyor olabilecek aktif
 * kayit) evet sayilir. Hic indirilmemis kayit hayir — cihaz yeni surumu hic almadi.
 */
export function wasUpdateAttempted(record: {
  status: FirmwareUpdateStatus;
  downloadCount?: number;
}): boolean {
  switch (record.status) {
    case FirmwareUpdateStatuses.Success:
    case FirmwareUpdateStatuses.InProgress:
      return true;
    case FirmwareUpdateStatuses.Failed:
    case FirmwareUpdateStatuses.Pending:
      return (record.downloadCount ?? 0) > 0;
    default:
      return false;
  }
}

export interface RollbackDecisionInput {
  /** Rollout kaydinin (geri donus oncesi) durumu. */
  recordStatus: FirmwareUpdateStatus;
  /** Cihazin bildirdigi mevcut surum. */
  currentVersion?: string;
  /** Rollout oncesi surum (kayittaki `fromVersion`). */
  previousVersion?: string;
  /** Geri alinan rollout'un surumu. */
  rolloutVersion: string;
  /** Donulecek surum. */
  targetVersion: string;
}

/**
 * Cihaz icin geri donus kaydi acilmali mi?
 *  - Cihaz zaten hedef surumdeyse hayir (/ota/check ayni surume guncelleme teklif etmez;
 *    kayit acilsa zaman asimina kadar bekler).
 *  - Hala rollout surumunu calistiran cihaz geri doner.
 *  - Basarili kayit + bilinmeyen surum → geri doner (ack aninda rollout surumune gecmisti).
 *  - Basarisiz / yarida kalan cihaz rollout oncesi surumunde kaldiysa geri alinacak bir sey
 *    yok; baska (belirsiz) bir surumdeyse geri doner.
 */
export function shouldRollBackDevice(input: RollbackDecisionInput): boolean {
  const { recordStatus, currentVersion, previousVersion, rolloutVersion, targetVersion } = input;
  if (targetVersion === rolloutVersion) return false;
  if (currentVersion === targetVersion) return false;
  if (currentVersion === rolloutVersion) return true;
  if (recordStatus === FirmwareUpdateStatuses.Success) return currentVersion === undefined;
  return currentVersion === undefined || currentVersion !== previousVersion;
}

export interface RollbackFirmwareCandidate extends FirmwareHardwareInfo {
  _id: { toString(): string };
  version: string;
  minimumBootloader?: string;
}

export interface ResolveRollbackFirmwareInput<F extends RollbackFirmwareCandidate> {
  /** Rollout'ta secilmis geri donus surumu (varsa). */
  explicit?: F | null;
  device: { hardwareType?: string; bootloaderVersion?: string };
  record: { fromFirmwareId?: { toString(): string } | null; fromVersion?: string };
  firmwaresById: Map<string, F>;
  firmwaresByVersion: Map<string, F[]>;
}

/**
 * Cihazin donecegi firmware'i secer: once rollout'un `rollbackFirmwareId`'si, cihaza uymuyorsa
 * (farkli donanim / bootloader) veya secilmemisse cihazin rollout oncesi surumu
 * (`fromFirmwareId`, yoksa `fromVersion` ile katalogda eslesen uyumlu surum).
 * Uyumlu aday yoksa `undefined` — cihaz atlanir.
 */
export function resolveRollbackFirmware<F extends RollbackFirmwareCandidate>(
  input: ResolveRollbackFirmwareInput<F>,
): F | undefined {
  const { explicit, device, record, firmwaresById, firmwaresByVersion } = input;

  const candidates: F[] = [];
  if (explicit) candidates.push(explicit);
  const previousById = record.fromFirmwareId
    ? firmwaresById.get(record.fromFirmwareId.toString())
    : undefined;
  if (previousById) candidates.push(previousById);
  if (record.fromVersion) candidates.push(...(firmwaresByVersion.get(record.fromVersion) ?? []));

  return candidates.find(
    (firmware) =>
      isFirmwareHardwareCompatible(device.hardwareType, firmware) &&
      isBootloaderCompatible(device.bootloaderVersion, firmware.minimumBootloader),
  );
}

export interface RollbackPlanRecord {
  deviceId: { toString(): string };
  status: FirmwareUpdateStatus;
  fromVersion?: string;
  fromFirmwareId?: { toString(): string } | null;
}

export interface RollbackPlanDevice {
  currentFirmwareVersion?: string;
  hardwareType?: string;
  bootloaderVersion?: string;
}

export interface RollbackPlanInput<
  R extends RollbackPlanRecord,
  D extends RollbackPlanDevice,
  F extends RollbackFirmwareCandidate,
> {
  /** Rollout'un yeni surumu almis/denemis cihaz kayitlari (`wasUpdateAttempted`). */
  records: R[];
  /** deviceId → cihaz (silinmis cihaz haritada yoktur ve sessizce atlanir). */
  devices: Map<string, D>;
  /** Baska bir aktif guncelleme kaydi olan cihazlar — cihaz basina tek aktif kayit kurali. */
  busyDeviceIds: Set<string>;
  explicit?: F | null;
  firmwaresById: Map<string, F>;
  firmwaresByVersion: Map<string, F[]>;
  rolloutVersion: string;
}

export interface RollbackPlan<R, D, F> {
  entries: { record: R; device: D; firmware: F }[];
  /** Geri donmesi gerektigi halde kaydi acilamayan cihaz (uyumlu surum yok / mesgul). */
  skipped: number;
}

/**
 * Geri donus plani (saf fonksiyon — DB'siz test edilir). Cihaz basina bir giris; ayni cihazin
 * birden fazla kaydi varsa ilki kullanilir. Geri donmesi gerekmeyen cihazlar (zaten hedef /
 * rollout oncesi surumde) ne plana ne `skipped` sayisina girer.
 */
export function planRollback<
  R extends RollbackPlanRecord,
  D extends RollbackPlanDevice,
  F extends RollbackFirmwareCandidate,
>(input: RollbackPlanInput<R, D, F>): RollbackPlan<R, D, F> {
  const entries: RollbackPlan<R, D, F>['entries'] = [];
  const seen = new Set<string>();
  let skipped = 0;

  for (const record of input.records) {
    const deviceId = record.deviceId.toString();
    if (seen.has(deviceId)) continue;
    seen.add(deviceId);

    const device = input.devices.get(deviceId);
    if (!device) continue;

    const firmware = resolveRollbackFirmware({
      explicit: input.explicit,
      device,
      record,
      firmwaresById: input.firmwaresById,
      firmwaresByVersion: input.firmwaresByVersion,
    });

    const needed = shouldRollBackDevice({
      recordStatus: record.status,
      currentVersion: device.currentFirmwareVersion,
      previousVersion: record.fromVersion,
      rolloutVersion: input.rolloutVersion,
      targetVersion: firmware?.version ?? record.fromVersion ?? '',
    });
    if (!needed) continue;

    if (!firmware || input.busyDeviceIds.has(deviceId)) {
      skipped++;
      continue;
    }
    entries.push({ record, device, firmware });
  }

  return { entries, skipped };
}

/** Iki firmware'in ortak destekledigi en az bir donanim var mi? */
export function sharesHardware(a: FirmwareHardwareInfo, b: FirmwareHardwareInfo): boolean {
  const hwA = a.supportedHardware?.length ? a.supportedHardware : [a.hardwareType];
  const hwB = new Set(b.supportedHardware?.length ? b.supportedHardware : [b.hardwareType]);
  return hwA.some((hw) => hwB.has(hw));
}
