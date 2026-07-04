import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectConnection, InjectModel } from '@nestjs/mongoose';
import { ClientSession, Connection, Model, Types } from 'mongoose';
import { ADMIN_FIRMWARE_MESSAGES } from '../../../common/messages';
import { runInTransaction } from '../../../common/database/transaction.helper';
import { Device, DeviceDocument } from '../../devices/device.schema';
import {
  DeviceGroup,
  DeviceGroupDocument,
} from '../../devices/schemas/device-group.schema';
import { FirmwareVersion, FirmwareVersionDocument } from '../schemas/firmware-version.schema';
import { FirmwareRollout, FirmwareRolloutDocument } from '../schemas/firmware-rollout.schema';
import { FirmwareUpdateRecord, FirmwareUpdateRecordDocument } from '../schemas/firmware-update-record.schema';
import { FirmwareRolloutDto } from '../dto/firmware.dto';
import {
  filterOtaEligibleDevices,
  isRolloutDue,
  resolveRolloutTarget,
  resolveTargetDeviceIds,
} from '../utils/firmware-rollout.helper';
import {
  DEFAULT_ROLLOUT_SCHEDULE_TYPE,
  FirmwareUpdateStatuses,
  RolloutScheduleTypes,
  RolloutTargetTypes,
  type RolloutScheduleType,
} from '../schemas/firmware-rollout.constants';

@Injectable()
export class RolloutService {
  constructor(
    @InjectModel(FirmwareVersion.name)
    private firmwareVersionModel: Model<FirmwareVersionDocument>,
    @InjectModel(FirmwareRollout.name)
    private firmwareRolloutModel: Model<FirmwareRolloutDocument>,
    @InjectModel(FirmwareUpdateRecord.name)
    private firmwareUpdateRecordModel: Model<FirmwareUpdateRecordDocument>,
    @InjectModel(Device.name)
    private deviceModel: Model<DeviceDocument>,
    @InjectModel(DeviceGroup.name)
    private deviceGroupModel: Model<DeviceGroupDocument>,
    @InjectConnection() private connection: Connection,
  ) {}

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
    const deviceGroupDeviceIds = await this.resolveDeviceGroupIds(resolved);

    const targetDeviceIds = await resolveTargetDeviceIds(
      this.deviceModel,
      resolved,
      dto.targetFirmIds?.map((id) => new Types.ObjectId(id)),
      dto.targetDeviceIds?.map((id) => new Types.ObjectId(id)),
      deviceGroupDeviceIds,
    );

    // configProfileId populate edilir — profil tabanli OTA politikasi/kanali cozulebilsin
    // (configSource='profile' cihazlarda efektif politika profilden gelir)
    const devices = await this.deviceModel
      .find({ _id: { $in: targetDeviceIds } })
      .populate('configProfileId', 'updatePolicy updateChannel');
    const eligible = filterOtaEligibleDevices(devices, firmware, firmware.channel);

    const due = isRolloutDue(scheduleType, scheduledAt);
    const now = new Date();

    const rollout = await runInTransaction(this.connection, async (session) => {
      const [created] = await this.firmwareRolloutModel.create(
        [
          {
            firmwareId: firmware._id,
            firmwareVersion: firmware.version,
            rollbackFirmwareId: dto.rollbackFirmwareId
              ? new Types.ObjectId(dto.rollbackFirmwareId)
              : undefined,
            createdBy: dto.createdBy ? new Types.ObjectId(dto.createdBy) : undefined,
            targetType: resolved.targetType,
            target: resolved.target,
            targetFirmIds: dto.targetFirmIds?.map((id) => new Types.ObjectId(id)),
            targetDeviceIds: dto.targetDeviceIds?.map((id) => new Types.ObjectId(id)),
            scheduleType,
            scheduledAt,
            startedAt: due ? now : undefined,
            percentage: dto.percentage,
            totalDevices: eligible.length,
            status: due ? FirmwareUpdateStatuses.InProgress : FirmwareUpdateStatuses.Pending,
          },
        ],
        { session },
      );

      if (due && eligible.length > 0) {
        await this.createPendingUpdateRecords(eligible, firmware, created._id, session);
      }

      return created;
    });

    return {
      rollout,
      targeted: targetDeviceIds.length,
      eligible: eligible.length,
      skipped: targetDeviceIds.length - eligible.length,
    };
  }

  private async resolveDeviceGroupIds(
    resolved: ReturnType<typeof resolveRolloutTarget>,
  ): Promise<Types.ObjectId[] | undefined> {
    if (resolved.targetType !== RolloutTargetTypes.DeviceGroup) {
      return undefined;
    }

    const groupId = resolved.target?.deviceGroupId;
    if (!groupId) return [];

    const group = await this.deviceGroupModel.findById(groupId).lean();
    if (!group) return [];

    return group.deviceIds ?? [];
  }

  private async createPendingUpdateRecords(
    devices: DeviceDocument[],
    firmware: FirmwareVersionDocument,
    rolloutId: Types.ObjectId,
    session: ClientSession,
  ) {
    const now = new Date();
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
  }

  /** Kayit durumlarindan rollout sayaclarini ve bitis durumunu gunceller. */
  async syncRolloutProgress(rolloutId: Types.ObjectId | string | undefined): Promise<void> {
    if (!rolloutId) return;

    const rollout = await this.firmwareRolloutModel.findById(rolloutId);
    if (!rollout || rollout.status === FirmwareUpdateStatuses.Cancelled) return;

    const records = await this.firmwareUpdateRecordModel
      .find({ rolloutId: rollout._id })
      .select('status')
      .lean();

    if (records.length === 0) return;

    const successCount = records.filter((r) => r.status === FirmwareUpdateStatuses.Success).length;
    const failedCount = records.filter((r) => r.status === FirmwareUpdateStatuses.Failed).length;
    const activeCount = records.filter(
      (r) =>
        r.status === FirmwareUpdateStatuses.Pending ||
        r.status === FirmwareUpdateStatuses.InProgress,
    ).length;

    rollout.successCount = successCount;
    rollout.failedCount = failedCount;

    if (activeCount === 0) {
      if (!rollout.finishedAt) rollout.finishedAt = new Date();
      rollout.status =
        failedCount === 0 ? FirmwareUpdateStatuses.Success : FirmwareUpdateStatuses.Failed;
    } else if (rollout.status === FirmwareUpdateStatuses.Pending) {
      rollout.status = FirmwareUpdateStatuses.InProgress;
    }

    await rollout.save();
  }
}
