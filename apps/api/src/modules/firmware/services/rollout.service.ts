import { BadRequestException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectConnection, InjectModel } from '@nestjs/mongoose';
import { ClientSession, Connection, Model, Types } from 'mongoose';
import { ADMIN_FIRMWARE_MESSAGES } from '../../../common/messages';
import { runInTransaction } from '../../../common/database/transaction.helper';
import { Device, DeviceDocument } from '../../devices/device.schema';
import { FirmwareVersion, FirmwareVersionDocument } from '../schemas/firmware-version.schema';
import { FirmwareRollout, FirmwareRolloutDocument } from '../schemas/firmware-rollout.schema';
import { FirmwareUpdateRecord, FirmwareUpdateRecordDocument } from '../schemas/firmware-update-record.schema';
import { FirmwareRolloutDto } from '../dto/firmware.dto';
import {
  ACTIVE_UPDATE_STATUSES,
  filterOtaEligibleDevices,
  isAlreadyOnVersion,
  isRolloutDue,
  planRollback,
  resolveRolloutTarget,
  resolveTargetDeviceIds,
  selectRolloutCohort,
  sharesHardware,
  shouldHaltRollout,
  wasUpdateAttempted,
  type ResolvedRolloutTarget,
} from '../utils/firmware-rollout.helper';
import {
  DEFAULT_ROLLOUT_SCHEDULE_TYPE,
  FirmwareUpdateStatuses,
  RolloutRollbackTriggers,
  RolloutScheduleTypes,
  type FirmwareUpdateStatus,
  type RolloutRollbackTrigger,
  type RolloutScheduleType,
} from '../schemas/firmware-rollout.constants';

const DEFAULT_FAILURE_THRESHOLD_PERCENT = 30;
const DEFAULT_HALT_MIN_FAILURES = 3;
const DEFAULT_RECORD_STALE_HOURS = 7 * 24;
const DUE_ROLLOUT_BATCH = 20;
const STALE_RECORD_BATCH = 500;

interface RolloutCohort {
  targeted: number;
  eligible: number;
  devices: DeviceDocument[];
}

/** Geri donus adayi rollout kaydi (lean). */
interface RollbackCandidateRecord {
  _id: Types.ObjectId;
  deviceId: Types.ObjectId;
  status: FirmwareUpdateStatus;
  downloadCount?: number;
  fromVersion?: string;
  fromFirmwareId?: Types.ObjectId;
}

/** Geri donus icin gereken cihaz alanlari (lean). */
interface RollbackDevice {
  _id: Types.ObjectId;
  deviceCode: string;
  currentFirmwareVersion?: string;
  currentFirmwareId?: Types.ObjectId;
  hardwareType?: string;
  bootloaderVersion?: string;
}

/** Geri donus katalog adayi (lean). */
interface RollbackFirmware {
  _id: Types.ObjectId;
  version: string;
  hardwareType: string;
  supportedHardware?: string[];
  minimumBootloader?: string;
}

export interface RollbackResult {
  deviceCount: number;
  skippedCount: number;
}

export interface CancelRolloutOptions {
  /** `true` → yeni surumu almis/denemis cihazlar geri donus kuyruguna alinir. */
  rollback?: boolean;
}

export interface CancelRolloutOutcome {
  rollout: FirmwareRolloutDocument;
  /** Yalnizca `rollback: true` ile. */
  rollback?: RollbackResult;
}

@Injectable()
export class RolloutService {
  private readonly logger = new Logger(RolloutService.name);

  constructor(
    @InjectModel(FirmwareVersion.name)
    private firmwareVersionModel: Model<FirmwareVersionDocument>,
    @InjectModel(FirmwareRollout.name)
    private firmwareRolloutModel: Model<FirmwareRolloutDocument>,
    @InjectModel(FirmwareUpdateRecord.name)
    private firmwareUpdateRecordModel: Model<FirmwareUpdateRecordDocument>,
    @InjectModel(Device.name)
    private deviceModel: Model<DeviceDocument>,
    @InjectConnection() private connection: Connection,
    private readonly config: ConfigService,
  ) {}

  private numberSetting(key: string, fallback: number): number {
    const raw = this.config.get<string>(key);
    if (raw === undefined || raw === '') return fallback;
    const value = Number(raw);
    return Number.isFinite(value) && value >= 0 ? value : fallback;
  }

  // ---------------------------------------------------------------------------
  // Olusturma / aktivasyon
  // ---------------------------------------------------------------------------

  async createRollout(dto: FirmwareRolloutDto) {
    const firmware = await this.firmwareVersionModel.findById(dto.firmwareId);
    if (!firmware) {
      throw new NotFoundException(ADMIN_FIRMWARE_MESSAGES.error.notFound);
    }

    const scheduleType: RolloutScheduleType =
      dto.scheduleType === RolloutScheduleTypes.Scheduled
        ? RolloutScheduleTypes.Scheduled
        : DEFAULT_ROLLOUT_SCHEDULE_TYPE;
    const scheduledAt = dto.scheduledAt ? new Date(dto.scheduledAt) : undefined;

    if (
      scheduleType === RolloutScheduleTypes.Scheduled &&
      (!scheduledAt || Number.isNaN(scheduledAt.getTime()))
    ) {
      throw new BadRequestException(ADMIN_FIRMWARE_MESSAGES.error.invalidSchedule);
    }

    if (dto.rollbackFirmwareId) {
      await this.assertValidRollbackFirmware(firmware, dto.rollbackFirmwareId);
    }

    const resolved = resolveRolloutTarget(dto);
    const legacyPartnerIds = dto.targetPartnerIds?.map((id) => new Types.ObjectId(id));
    const legacyDeviceIds = dto.targetDeviceIds?.map((id) => new Types.ObjectId(id));

    const cohort = await this.resolveCohort(
      firmware,
      resolved,
      dto.percentage,
      legacyPartnerIds,
      legacyDeviceIds,
    );

    const due = isRolloutDue(scheduleType, scheduledAt);
    const now = new Date();
    const supersededRolloutIds: Types.ObjectId[] = [];

    const rollout = await runInTransaction(this.connection, async (session) => {
      supersededRolloutIds.length = 0; // transaction yeniden denenirse temiz basla
      // Hemen baslayan ve kohortu bos olan rollout'un yapacak isi yok — acik kalmasin
      const nothingToDo = due && cohort.devices.length === 0;

      const [created] = await this.firmwareRolloutModel.create(
        [
          {
            firmwareId: firmware._id,
            firmwareVersion: firmware.version,
            rollbackFirmwareId: dto.rollbackFirmwareId ?? undefined,
            createdBy: dto.createdBy ?? undefined,
            targetType: resolved.targetType,
            target: resolved.target,
            targetPartnerIds: dto.targetPartnerIds,
            targetDeviceIds: dto.targetDeviceIds,
            scheduleType,
            scheduledAt,
            startedAt: due ? now : undefined,
            finishedAt: nothingToDo ? now : undefined,
            percentage: dto.percentage,
            failureThresholdPercent: dto.failureThresholdPercent,
            // Planli rollout'ta bu degerler tahmindir; aktivasyon aninda yeniden hesaplanir
            eligibleDevices: cohort.eligible,
            totalDevices: cohort.devices.length,
            status: nothingToDo
              ? FirmwareUpdateStatuses.Success
              : due
                ? FirmwareUpdateStatuses.InProgress
                : FirmwareUpdateStatuses.Pending,
          },
        ],
        { session },
      );

      if (due && cohort.devices.length > 0) {
        supersededRolloutIds.push(
          ...(await this.createPendingUpdateRecords(
            cohort.devices,
            firmware,
            created._id,
            session,
          )),
        );
      }

      return created;
    });

    await this.reconcileRollouts(supersededRolloutIds);

    return {
      rollout,
      targeted: cohort.targeted,
      eligible: cohort.eligible,
      // Kademeli rollout'ta secilen kohort (yuzde uygulandiktan sonra)
      selected: cohort.devices.length,
      skipped: cohort.targeted - cohort.eligible,
    };
  }

  /**
   * Geri donus surumu: mevcut olmali, dagitilan surumden farkli olmali ve en az bir ortak
   * donanimi desteklemeli (aksi halde hicbir cihaz ona donemez).
   */
  private async assertValidRollbackFirmware(
    firmware: FirmwareVersionDocument,
    rollbackFirmwareId: string,
  ): Promise<void> {
    const rollbackFirmware = await this.firmwareVersionModel.findById(rollbackFirmwareId);
    if (
      !rollbackFirmware ||
      rollbackFirmware._id.equals(firmware._id) ||
      rollbackFirmware.version === firmware.version ||
      !sharesHardware(rollbackFirmware, firmware)
    ) {
      throw new BadRequestException(ADMIN_FIRMWARE_MESSAGES.error.invalidRollbackFirmware);
    }
  }

  /**
   * Hedef → uygun cihazlar → yuzdelik kohort. Zaten hedef surumde olan cihazlar atlanir
   * (ayni firmware icin yuzdeyi artirarak acilan ikinci rollout yalnizca yeni cihazlara gider).
   */
  private async resolveCohort(
    firmware: FirmwareVersionDocument,
    resolved: ResolvedRolloutTarget,
    percentage: number | undefined,
    legacyPartnerIds?: Types.ObjectId[],
    legacyDeviceIds?: Types.ObjectId[],
  ): Promise<RolloutCohort> {
    const targetDeviceIds = await resolveTargetDeviceIds(
      this.deviceModel,
      resolved,
      legacyPartnerIds,
      legacyDeviceIds,
    );

    // configProfileId populate edilir — profil tabanli OTA politikasi/kanali cozulebilsin
    // (configSource='profile' cihazlarda efektif politika profilden gelir)
    const devices = await this.deviceModel
      .find({ _id: { $in: targetDeviceIds } })
      .populate('configProfileId', 'updatePolicy updateChannel');
    const eligible = filterOtaEligibleDevices(devices, firmware, firmware.channel);

    // Kohort tum uygun cihazlar uzerinden secilir (deterministik); sonra zaten guncel olanlar cikarilir
    const cohort = selectRolloutCohort(
      eligible,
      firmware._id.toString(),
      percentage,
    ).filter((device) => !isAlreadyOnVersion(device, firmware.version));

    return {
      targeted: targetDeviceIds.length,
      eligible: eligible.length,
      devices: cohort,
    };
  }

  /**
   * Cihazlar icin bekleyen guncelleme kayitlarini acar. Cihazin baska bir rollout'tan
   * kalan aktif kaydi varsa iptal edilir (supersede) — aksi halde cihaz basina birden
   * fazla aktif kayit olusur ve eski rollout hic bitemez.
   * @returns kaydi iptal edilen (sayaclari yeniden hesaplanmasi gereken) rollout kimlikleri
   */
  private async createPendingUpdateRecords(
    devices: DeviceDocument[],
    firmware: FirmwareVersionDocument,
    rolloutId: Types.ObjectId,
    session: ClientSession,
  ): Promise<Types.ObjectId[]> {
    const now = new Date();
    const deviceIds = devices.map((device) => device._id);

    const superseded = await this.firmwareUpdateRecordModel
      .find({ deviceId: { $in: deviceIds }, status: { $in: ACTIVE_UPDATE_STATUSES } })
      .select('rolloutId')
      .session(session)
      .lean();

    if (superseded.length > 0) {
      await this.firmwareUpdateRecordModel.updateMany(
        { _id: { $in: superseded.map((record) => record._id) } },
        {
          $set: {
            status: FirmwareUpdateStatuses.Cancelled,
            completedAt: now,
            errorMessage: `superseded by rollout ${rolloutId.toString()}`,
          },
        },
        { session },
      );
    }

    const records = devices.map((device) => {
      const snapshot = device as {
        _id: Types.ObjectId;
        deviceCode: string;
        currentFirmwareVersion?: string;
        currentFirmwareId?: Types.ObjectId;
      };

      return {
        deviceId: snapshot._id,
        deviceCode: snapshot.deviceCode,
        firmwareId: firmware._id,
        rolloutId,
        // Geri donus hedefi icin rollout oncesi firmware saklanir
        fromFirmwareId: snapshot.currentFirmwareId,
        fromVersion: snapshot.currentFirmwareVersion ?? 'unknown',
        toVersion: firmware.version,
        status: FirmwareUpdateStatuses.Pending,
        attempt: 1,
        startedAt: now,
      };
    });

    await this.firmwareUpdateRecordModel.insertMany(records, { session });

    const affected = new Map<string, Types.ObjectId>();
    for (const record of superseded) {
      if (record.rolloutId) affected.set(record.rolloutId.toString(), record.rolloutId);
    }
    return [...affected.values()];
  }

  /**
   * Zamani gelen planli rollout'lari baslatir (RolloutSchedulerService her dakika cagirir).
   *
   * Her rollout tek transaction icinde atomik olarak ustlenilir: `status: pending` kosullu
   * guncelleme yalnizca bir instance'ta basarili olur, digeri (write conflict sonrasi yeniden
   * denediginde) kaydi artik pending bulmaz. Boylece ayni rollout iki kez aktive edilmez.
   */
  async activateDueRollouts(now: Date = new Date()): Promise<number> {
    const due = await this.firmwareRolloutModel
      .find({
        status: FirmwareUpdateStatuses.Pending,
        scheduleType: RolloutScheduleTypes.Scheduled,
        scheduledAt: { $lte: now },
      })
      .sort({ scheduledAt: 1 })
      .limit(DUE_ROLLOUT_BATCH)
      .select('_id')
      .lean();

    let activated = 0;
    for (const { _id } of due) {
      try {
        if (await this.activateRollout(_id)) activated++;
      } catch (err) {
        this.logger.error(
          `Planli rollout baslatilamadi: ${_id.toString()}`,
          err instanceof Error ? err.stack : String(err),
        );
      }
    }
    return activated;
  }

  private async activateRollout(rolloutId: Types.ObjectId): Promise<boolean> {
    const supersededRolloutIds: Types.ObjectId[] = [];

    const activated = await runInTransaction(this.connection, async (session) => {
      supersededRolloutIds.length = 0;
      const now = new Date();

      const claimed = await this.firmwareRolloutModel.findOneAndUpdate(
        { _id: rolloutId, status: FirmwareUpdateStatuses.Pending },
        { $set: { status: FirmwareUpdateStatuses.InProgress, startedAt: now } },
        { session, returnDocument: 'after' },
      );
      if (!claimed) return false;

      const firmware = await this.firmwareVersionModel
        .findById(claimed.firmwareId)
        .session(session);
      if (!firmware) {
        // Firmware bu arada silinmis — rollout'u hata ile kapat
        await this.firmwareRolloutModel.updateOne(
          { _id: claimed._id },
          {
            $set: {
              status: FirmwareUpdateStatuses.Failed,
              finishedAt: now,
              haltReason: 'firmware no longer available',
            },
          },
          { session },
        );
        return true;
      }

      // Kohort aktivasyon aninda yeniden hesaplanir (planlama ile baslangic arasinda filo degismis olabilir)
      const cohort = await this.resolveCohort(
        firmware,
        { targetType: claimed.targetType, target: claimed.target },
        claimed.percentage,
        claimed.targetPartnerIds,
        claimed.targetDeviceIds,
      );

      const empty = cohort.devices.length === 0;
      await this.firmwareRolloutModel.updateOne(
        { _id: claimed._id },
        {
          $set: {
            eligibleDevices: cohort.eligible,
            totalDevices: cohort.devices.length,
            ...(empty
              ? { status: FirmwareUpdateStatuses.Success, finishedAt: now }
              : {}),
          },
        },
        { session },
      );

      if (!empty) {
        supersededRolloutIds.push(
          ...(await this.createPendingUpdateRecords(
            cohort.devices,
            firmware,
            claimed._id,
            session,
          )),
        );
      }
      return true;
    });

    if (activated) {
      this.logger.log(`Planli rollout baslatildi: ${rolloutId.toString()}`);
      await this.reconcileRollouts(supersededRolloutIds);
    }
    return activated;
  }

  // ---------------------------------------------------------------------------
  // Ilerleme sayaclari
  // ---------------------------------------------------------------------------

  /**
   * Bir cihaz kaydi sonuclandiginda (basari / kalici hata) rollout sayacini atomik `$inc`
   * ile gunceller. Onceden her ack'te rollout'un TUM kayitlari okunuyordu (10k cihazlik
   * rollout'ta ~10k x 10k dokuman); artik ack basina sabit maliyet.
   */
  async recordOutcome(
    rolloutId: Types.ObjectId | string | undefined,
    outcome: 'success' | 'failed',
  ): Promise<void> {
    if (!rolloutId) return;

    const rollout = await this.firmwareRolloutModel.findOneAndUpdate(
      { _id: rolloutId, status: { $in: ACTIVE_UPDATE_STATUSES } },
      { $inc: outcome === 'success' ? { successCount: 1 } : { failedCount: 1 } },
      { returnDocument: 'after' },
    );
    if (!rollout) return;

    if (outcome === 'failed' && this.exceedsFailureThreshold(rollout)) {
      await this.haltRollout(rollout);
      return;
    }
    await this.finalizeIfComplete(rollout);
  }

  private exceedsFailureThreshold(rollout: FirmwareRolloutDocument): boolean {
    return shouldHaltRollout({
      successCount: rollout.successCount,
      failedCount: rollout.failedCount,
      thresholdPercent:
        rollout.failureThresholdPercent ??
        this.numberSetting(
          'OTA_ROLLOUT_FAILURE_THRESHOLD_PERCENT',
          DEFAULT_FAILURE_THRESHOLD_PERCENT,
        ),
      minFailures: this.numberSetting(
        'OTA_ROLLOUT_HALT_MIN_FAILURES',
        DEFAULT_HALT_MIN_FAILURES,
      ),
    });
  }

  /**
   * Hata orani esigi asildi — rollout'u durdur: durum `failed`, bekleyen cihaz kayitlari iptal
   * (kalan cihazlar bozuk firmware'i almaz) ve yeni surumu almis/denemis cihazlar ayni
   * transaction icinde geri donus kuyruguna alinir (bkz. `queueRollback`).
   *
   * Durdurma `status` kosullu guncelleme ile ustlenilir: ayni anda gelen iki basarisiz ack
   * (veya iki instance) rollout'u iki kez durdurup iki kez geri donus acamaz.
   */
  private async haltRollout(rollout: FirmwareRolloutDocument): Promise<void> {
    const now = new Date();
    const completed = rollout.successCount + rollout.failedCount;
    const reason = `failure rate ${rollout.failedCount}/${completed} exceeded threshold`;

    let outcome: { rollback: RollbackResult | null } | null;
    try {
      outcome = await this.runHalt(rollout, reason, now, true);
    } catch (err) {
      // Geri donus adimi hata verirse (or. es zamanli kayit cakismasi) transaction tumden geri
      // alinir; durdurma yine de yapilmali — bozuk firmware dagitimi devam etmesin.
      this.logger.error(
        `Geri donus kuyruga alinamadi, rollout yalnizca durduruluyor (${rollout._id.toString()})`,
        err instanceof Error ? err.stack : String(err),
      );
      outcome = await this.runHalt(rollout, reason, now, false);
    }

    if (outcome) {
      const rollback = outcome.rollback
        ? `geri donus: ${outcome.rollback.deviceCount} cihaz, ${outcome.rollback.skippedCount} atlandi`
        : 'geri donus yok';
      this.logger.error(
        `Rollout otomatik durduruldu (${rollout._id.toString()}): ${reason}; ${rollback}`,
      );
    }
  }

  /** Durdurma transaction'i. @returns null → rollout zaten aktif degil (baska istek durdurdu). */
  private runHalt(
    rollout: FirmwareRolloutDocument,
    reason: string,
    now: Date,
    withRollback: boolean,
  ): Promise<{ rollback: RollbackResult | null } | null> {
    return runInTransaction(this.connection, async (session) => {
      const updated = await this.firmwareRolloutModel.findOneAndUpdate(
        { _id: rollout._id, status: { $in: ACTIVE_UPDATE_STATUSES } },
        {
          $set: {
            status: FirmwareUpdateStatuses.Failed,
            haltedAt: now,
            finishedAt: now,
            haltReason: reason,
          },
        },
        { session, returnDocument: 'after' },
      );
      if (!updated) return null;

      // Adaylar iptalden ONCE okunur — indirmesi baslamis aktif kayitlar da dahil olsun
      const candidates = withRollback
        ? await this.loadRollbackCandidates(updated._id, session)
        : [];

      await this.firmwareUpdateRecordModel.updateMany(
        { rolloutId: rollout._id, status: { $in: ACTIVE_UPDATE_STATUSES } },
        {
          $set: {
            status: FirmwareUpdateStatuses.Cancelled,
            completedAt: now,
            errorMessage: 'rollout halted: failure threshold exceeded',
          },
        },
        { session },
      );

      if (!withRollback) return { rollback: null };
      return {
        rollback: await this.queueRollback(
          updated,
          candidates,
          RolloutRollbackTriggers.Halt,
          now,
          session,
        ),
      };
    });
  }

  /**
   * Rollout iptali — yalnizca bekleyen/devam eden rollout iptal edilebilir. `rollback` istenirse
   * yeni surumu almis/denemis cihazlar ayni transaction icinde geri donus kuyruguna alinir.
   * @returns null → rollout yok veya artik aktif degil (tamamlanmis / iptal edilmis)
   */
  async cancelRollout(
    rolloutId: Types.ObjectId | string,
    options: CancelRolloutOptions = {},
  ): Promise<CancelRolloutOutcome | null> {
    const now = new Date();

    const outcome = await runInTransaction(this.connection, async (session) => {
      const rollout = await this.firmwareRolloutModel.findOneAndUpdate(
        { _id: rolloutId, status: { $in: ACTIVE_UPDATE_STATUSES } },
        { $set: { status: FirmwareUpdateStatuses.Cancelled, cancelledAt: now } },
        { session, returnDocument: 'after' },
      );
      if (!rollout) return null;

      const candidates = options.rollback
        ? await this.loadRollbackCandidates(rollout._id, session)
        : [];

      // Bekleyen/devam eden cihaz kayitlarini da iptal et
      await this.firmwareUpdateRecordModel.updateMany(
        { rolloutId: rollout._id, status: { $in: ACTIVE_UPDATE_STATUSES } },
        { $set: { status: FirmwareUpdateStatuses.Cancelled, completedAt: now } },
        { session },
      );

      if (!options.rollback) return { rollout };

      const rollback = await this.queueRollback(
        rollout,
        candidates,
        RolloutRollbackTriggers.Cancel,
        now,
        session,
      );
      return { rollout, rollback: rollback ?? undefined };
    });

    if (outcome?.rollback) {
      this.logger.warn(
        `Rollout iptal edildi ve geri alindi (${String(rolloutId)}): ` +
          `${outcome.rollback.deviceCount} cihaz, ${outcome.rollback.skippedCount} atlandi`,
      );
    }
    return outcome;
  }

  // ---------------------------------------------------------------------------
  // Geri donus (rollback)
  // ---------------------------------------------------------------------------

  /**
   * Rollout'un yeni surumu almis veya almaya calismis cihaz kayitlari (geri donus adaylari).
   * Iptal/supersede edilmis kayitlar dahil degildir — o cihazlar baska rollout'a gecmistir.
   */
  private async loadRollbackCandidates(
    rolloutId: Types.ObjectId,
    session: ClientSession,
  ): Promise<RollbackCandidateRecord[]> {
    const records = await this.firmwareUpdateRecordModel
      .find({
        rolloutId,
        isRollback: { $ne: true },
        status: {
          $in: [
            FirmwareUpdateStatuses.Success,
            FirmwareUpdateStatuses.Failed,
            ...ACTIVE_UPDATE_STATUSES,
          ],
        },
      })
      .select('deviceId status downloadCount fromVersion fromFirmwareId')
      .sort({ createdAt: -1 })
      .session(session)
      .lean<RollbackCandidateRecord[]>();
    return records.filter(wasUpdateAttempted);
  }

  /**
   * Geri donus kayitlarini acar. Cihaz tarafi sozlesmesi degismez: cihaz bir sonraki
   * `/ota/check`'te eski surumu normal bir guncelleme gibi alir (download → ack).
   *
   * Hedef: rollout'un `rollbackFirmwareId`'si; secilmemisse veya cihaza uymuyorsa cihazin
   * rollout oncesi surumu (`fromFirmwareId` / `fromVersion`). Uyumlu surum bulunamayan veya
   * baska aktif guncellemesi olan cihaz atlanir (`rollbackSkippedCount`).
   *
   * Idempotent: `rolledBackAt` yalnizca bir kez set edilir (kosullu guncelleme); ikinci cagri
   * null doner. Cagiran transaction'in (durdurma / iptal) parcasi olarak calisir.
   */
  private async queueRollback(
    rollout: FirmwareRolloutDocument,
    candidates: RollbackCandidateRecord[],
    trigger: RolloutRollbackTrigger,
    now: Date,
    session: ClientSession,
  ): Promise<RollbackResult | null> {
    const claimed = await this.firmwareRolloutModel.findOneAndUpdate(
      { _id: rollout._id, rolledBackAt: { $exists: false } },
      { $set: { rolledBackAt: now, rollbackTrigger: trigger } },
      { session, returnDocument: 'after' },
    );
    if (!claimed) return null;

    const result =
      candidates.length > 0
        ? await this.insertRollbackRecords(claimed, candidates, now, session)
        : { deviceCount: 0, skippedCount: 0 };

    await this.firmwareRolloutModel.updateOne(
      { _id: rollout._id },
      {
        $set: {
          rollbackDeviceCount: result.deviceCount,
          rollbackSkippedCount: result.skippedCount,
        },
      },
      { session },
    );
    return result;
  }

  private async insertRollbackRecords(
    rollout: FirmwareRolloutDocument,
    candidates: RollbackCandidateRecord[],
    now: Date,
    session: ClientSession,
  ): Promise<RollbackResult> {
    const deviceIds = [...new Set(candidates.map((r) => r.deviceId.toString()))].map(
      (id) => new Types.ObjectId(id),
    );

    // Ayni session uzerinde paralel islem yapilmaz (Mongo transaction'larinda desteklenmez)
    const devices = await this.deviceModel
      .find({ _id: { $in: deviceIds } })
      .select('deviceCode currentFirmwareVersion currentFirmwareId hardwareType bootloaderVersion')
      .session(session)
      .lean<RollbackDevice[]>();

    // Rollout'un kendi aktif kayitlari bu noktada iptal edilmistir; kalanlar baska rollout'lara ait
    const busy = await this.firmwareUpdateRecordModel
      .find({ deviceId: { $in: deviceIds }, status: { $in: ACTIVE_UPDATE_STATUSES } })
      .select('deviceId')
      .session(session)
      .lean<{ deviceId: Types.ObjectId }[]>();

    const explicit = rollout.rollbackFirmwareId
      ? await this.firmwareVersionModel
          .findById(rollout.rollbackFirmwareId)
          .session(session)
          .lean<RollbackFirmware>()
      : null;

    // Rollout oncesi surumler — id ile (yeni kayitlar) veya surum adiyla (eski kayitlar)
    const previousIds = candidates.flatMap((r) => (r.fromFirmwareId ? [r.fromFirmwareId] : []));
    const previousVersions = [
      ...new Set(
        candidates.flatMap((r) =>
          r.fromVersion && r.fromVersion !== 'unknown' ? [r.fromVersion] : [],
        ),
      ),
    ];
    const previous =
      previousIds.length > 0 || previousVersions.length > 0
        ? await this.firmwareVersionModel
            .find({
              $or: [{ _id: { $in: previousIds } }, { version: { $in: previousVersions } }],
            })
            .sort({ createdAt: -1 })
            .session(session)
            .lean<RollbackFirmware[]>()
        : [];

    const firmwaresById = new Map(previous.map((fw) => [fw._id.toString(), fw]));
    const firmwaresByVersion = new Map<string, RollbackFirmware[]>();
    for (const fw of previous) {
      firmwaresByVersion.set(fw.version, [...(firmwaresByVersion.get(fw.version) ?? []), fw]);
    }

    const plan = planRollback({
      records: candidates,
      devices: new Map(devices.map((d) => [d._id.toString(), d])),
      busyDeviceIds: new Set(busy.map((r) => r.deviceId.toString())),
      explicit,
      firmwaresById,
      firmwaresByVersion,
      rolloutVersion: rollout.firmwareVersion,
    });

    if (plan.entries.length > 0) {
      await this.firmwareUpdateRecordModel.insertMany(
        plan.entries.map(({ device, firmware }) => ({
          deviceId: device._id,
          deviceCode: device.deviceCode,
          firmwareId: firmware._id,
          rolloutId: rollout._id,
          isRollback: true,
          fromFirmwareId: device.currentFirmwareId,
          fromVersion: device.currentFirmwareVersion ?? 'unknown',
          toVersion: firmware.version,
          status: FirmwareUpdateStatuses.Pending,
          attempt: 1,
          startedAt: now,
        })),
        { session },
      );
    }

    return { deviceCount: plan.entries.length, skippedCount: plan.skipped };
  }

  /** Geri donus kayitlarinin durum dagilimi (admin rollout detayi). */
  async getRollbackProgress(rolloutId: Types.ObjectId) {
    const counts = await this.firmwareUpdateRecordModel.aggregate<{
      _id: string;
      count: number;
    }>([
      { $match: { rolloutId, isRollback: true } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);
    const countOf = (status: string) =>
      counts.find((row) => row._id === status)?.count ?? 0;

    return {
      total: counts.reduce((sum, row) => sum + row.count, 0),
      pending: countOf(FirmwareUpdateStatuses.Pending),
      inProgress: countOf(FirmwareUpdateStatuses.InProgress),
      success: countOf(FirmwareUpdateStatuses.Success),
      failed: countOf(FirmwareUpdateStatuses.Failed),
      cancelled: countOf(FirmwareUpdateStatuses.Cancelled),
    };
  }

  /** Aktif kayit kalmadiysa rollout'u kapatir (index'li tek `exists` sorgusu). */
  private async finalizeIfComplete(rollout: FirmwareRolloutDocument): Promise<void> {
    const hasActive = await this.firmwareUpdateRecordModel.exists({
      rolloutId: rollout._id,
      status: { $in: ACTIVE_UPDATE_STATUSES },
    });
    if (hasActive) return;

    await this.firmwareRolloutModel.updateOne(
      { _id: rollout._id, status: { $in: ACTIVE_UPDATE_STATUSES } },
      {
        $set: {
          status:
            rollout.failedCount === 0
              ? FirmwareUpdateStatuses.Success
              : FirmwareUpdateStatuses.Failed,
          finishedAt: new Date(),
        },
      },
    );
  }

  /**
   * Sayaclari kayitlardan yeniden hesaplar (mutabakat). Normal akista sayaclar `$inc` ile
   * tutulur; bu metod supersede/zaman asimi gibi toplu degisikliklerden sonra ve admin
   * detay ekraninda kullanilir. Index'li `$group` — dokumanlar belleğe yuklenmez.
   */
  async syncRolloutProgress(rolloutId: Types.ObjectId | string | undefined): Promise<void> {
    if (!rolloutId) return;

    const rollout = await this.firmwareRolloutModel.findById(rolloutId);
    if (
      !rollout ||
      (rollout.status !== FirmwareUpdateStatuses.Pending &&
        rollout.status !== FirmwareUpdateStatuses.InProgress)
    ) {
      return;
    }

    const counts = await this.firmwareUpdateRecordModel.aggregate<{
      _id: string;
      count: number;
    }>([
      { $match: { rolloutId: rollout._id, isRollback: { $ne: true } } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);
    if (counts.length === 0) return;

    const countOf = (status: string) =>
      counts.find((row) => row._id === status)?.count ?? 0;
    const successCount = countOf(FirmwareUpdateStatuses.Success);
    const failedCount = countOf(FirmwareUpdateStatuses.Failed);
    const activeCount =
      countOf(FirmwareUpdateStatuses.Pending) + countOf(FirmwareUpdateStatuses.InProgress);

    const update: Record<string, unknown> = { successCount, failedCount };
    if (activeCount === 0) {
      update.finishedAt = rollout.finishedAt ?? new Date();
      update.status =
        failedCount === 0 ? FirmwareUpdateStatuses.Success : FirmwareUpdateStatuses.Failed;
    } else if (rollout.status === FirmwareUpdateStatuses.Pending) {
      update.status = FirmwareUpdateStatuses.InProgress;
    }

    // Bu arada iptal/durdurma olduysa uzerine yazma
    await this.firmwareRolloutModel.updateOne(
      { _id: rollout._id, status: { $in: ACTIVE_UPDATE_STATUSES } },
      { $set: update },
    );
  }

  private async reconcileRollouts(rolloutIds: Types.ObjectId[]): Promise<void> {
    for (const id of rolloutIds) {
      try {
        await this.syncRolloutProgress(id);
      } catch (err) {
        this.logger.error(
          `Rollout mutabakati basarisiz: ${id.toString()}`,
          err instanceof Error ? err.stack : String(err),
        );
      }
    }
  }

  // ---------------------------------------------------------------------------
  // Zaman asimi
  // ---------------------------------------------------------------------------

  /**
   * Cok uzun suredir sonuclanmayan (cihaz hic ack gondermeyen / hic baglanmayan) aktif
   * kayitlari basarisiz sayar; aksi halde rollout sonsuza kadar `in_progress` kalir.
   * Sure: OTA_RECORD_STALE_HOURS (varsayilan 7 gun, 0 → kapali).
   */
  async expireStaleRecords(now: Date = new Date()): Promise<number> {
    const staleHours = this.numberSetting('OTA_RECORD_STALE_HOURS', DEFAULT_RECORD_STALE_HOURS);
    if (staleHours <= 0) return 0;
    const cutoff = new Date(now.getTime() - staleHours * 3600_000);

    const stale = await this.firmwareUpdateRecordModel
      .find({ status: { $in: ACTIVE_UPDATE_STATUSES }, startedAt: { $lt: cutoff } })
      .limit(STALE_RECORD_BATCH)
      .select('rolloutId')
      .lean();
    if (stale.length === 0) return 0;

    const result = await this.firmwareUpdateRecordModel.updateMany(
      {
        _id: { $in: stale.map((record) => record._id) },
        status: { $in: ACTIVE_UPDATE_STATUSES },
      },
      {
        $set: {
          status: FirmwareUpdateStatuses.Failed,
          completedAt: now,
          errorMessage: `timed out: no result within ${staleHours}h`,
        },
      },
    );

    const affected = new Map<string, Types.ObjectId>();
    for (const record of stale) {
      if (record.rolloutId) affected.set(record.rolloutId.toString(), record.rolloutId);
    }
    await this.reconcileRollouts([...affected.values()]);

    return result.modifiedCount;
  }
}
