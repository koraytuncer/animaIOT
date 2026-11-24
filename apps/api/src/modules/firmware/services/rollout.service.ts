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
  resolveRolloutTarget,
  resolveTargetDeviceIds,
  selectRolloutCohort,
  shouldHaltRollout,
  type ResolvedRolloutTarget,
} from '../utils/firmware-rollout.helper';
import {
  DEFAULT_ROLLOUT_SCHEDULE_TYPE,
  FirmwareUpdateStatuses,
  RolloutScheduleTypes,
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
      };

      return {
        deviceId: snapshot._id,
        deviceCode: snapshot.deviceCode,
        firmwareId: firmware._id,
        rolloutId,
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
   * Hata orani esigi asildi — rollout'u durdur: durum `failed`, bekleyen cihaz kayitlari iptal.
   * Kalan cihazlar bozuk firmware'i almaz. (Otomatik geri alma/rollback YOK — bkz. docs/api/firmware.md.)
   */
  private async haltRollout(rollout: FirmwareRolloutDocument): Promise<void> {
    const now = new Date();
    const completed = rollout.successCount + rollout.failedCount;
    const reason = `failure rate ${rollout.failedCount}/${completed} exceeded threshold`;

    const halted = await runInTransaction(this.connection, async (session) => {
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
      if (!updated) return false;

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
      return true;
    });

    if (halted) {
      this.logger.error(
        `Rollout otomatik durduruldu (${rollout._id.toString()}): ${reason}`,
      );
    }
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
      { $match: { rolloutId: rollout._id } },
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
