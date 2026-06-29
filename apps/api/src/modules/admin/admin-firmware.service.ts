import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { createHash } from 'crypto';
import { extname } from 'path';
import {
  FirmwareUpdateStatus,
  RolloutScheduleType,
  UpdateChannel,
} from '@repo/types';
import { ADMIN_FIRMWARE_MESSAGES } from '../../common/messages';
import { Device, DeviceDocument } from '../devices/device.schema';
import { FIRMWARE_ALLOWED_EXTENSIONS } from './firmware-upload.config';
import { FirmwareStorageService } from './firmware-storage.service';
import { FirmwareVersion, FirmwareVersionDocument } from './schemas/firmware-version.schema';
import { FirmwareRollout, FirmwareRolloutDocument } from './schemas/firmware-rollout.schema';
import { FirmwareUpdateRecord, FirmwareUpdateRecordDocument } from './schemas/firmware-update-record.schema';
import { FirmwareUploadDto, FirmwareRolloutDto } from './admin-new.dto';
import {
  filterOtaEligibleDevices,
  isRolloutDue,
  resolveRolloutTarget,
  resolveTargetDeviceIds,
} from './firmware-rollout.helper';

@Injectable()
export class AdminFirmwareService {
  constructor(
    @InjectModel(FirmwareVersion.name)
    private firmwareVersionModel: Model<FirmwareVersionDocument>,
    @InjectModel(FirmwareRollout.name)
    private firmwareRolloutModel: Model<FirmwareRolloutDocument>,
    @InjectModel(FirmwareUpdateRecord.name)
    private firmwareUpdateRecordModel: Model<FirmwareUpdateRecordDocument>,
    @InjectModel(Device.name)
    private deviceModel: Model<DeviceDocument>,
    private readonly firmwareStorage: FirmwareStorageService,
  ) {}

  async listFirmware() {
    return this.firmwareVersionModel.find().sort({ createdAt: -1 });
  }

  async getFirmware(id: string) {
    const firmware = await this.firmwareVersionModel.findById(id);
    if (!firmware) {
      throw new NotFoundException(ADMIN_FIRMWARE_MESSAGES.error.notFound);
    }

    const rollouts = await this.firmwareRolloutModel
      .find({ firmwareId: firmware._id })
      .sort({ createdAt: -1 });

    const updateRecords = await this.firmwareUpdateRecordModel
      .find({ firmwareId: firmware._id })
      .sort({ createdAt: -1 });

    return { firmware, rollouts, history: updateRecords };
  }

  /** Bu firmware surumunu kullanan cihazlari listele. */
  async listDevicesByFirmware(id: string) {
    const firmware = await this.firmwareVersionModel.findById(id);
    if (!firmware) {
      throw new NotFoundException(ADMIN_FIRMWARE_MESSAGES.error.notFound);
    }

    return this.deviceModel
      .find({
        $or: [
          { currentFirmwareId: firmware._id },
          { currentFirmwareVersion: firmware.version },
        ],
      })
      .populate('assignedToFirmId', 'name')
      .sort({ deviceCode: 1 });
  }

  async uploadFirmware(
    dto: FirmwareUploadDto,
    file: { originalname: string; size: number; buffer: Buffer },
  ) {
    const ext = extname(file.originalname).toLowerCase();
    if (!FIRMWARE_ALLOWED_EXTENSIONS.has(ext)) {
      throw new BadRequestException(ADMIN_FIRMWARE_MESSAGES.error.invalidFileType);
    }

    const duplicate = await this.firmwareVersionModel.findOne({
      version: dto.version,
      hardwareType: dto.hardwareType,
    });
    if (duplicate) {
      throw new ConflictException(ADMIN_FIRMWARE_MESSAGES.error.duplicateVersion);
    }

    const checksum = createHash('sha256').update(file.buffer).digest('hex');
    const storageKey = this.firmwareStorage.buildStorageKey(
      dto.hardwareType,
      dto.version,
      file.originalname,
    );

    await this.firmwareStorage.save(file.buffer, storageKey);

    try {
      return await this.firmwareVersionModel.create({
        version: dto.version,
        hardwareType: dto.hardwareType,
        supportedHardware: dto.supportedHardware?.length
          ? dto.supportedHardware
          : [dto.hardwareType],
        minimumBootloader: dto.minimumBootloader,
        releaseNote: dto.releaseNote ?? dto.description,
        channel: dto.channel ?? UpdateChannel.Stable,
        fileName: file.originalname,
        fileSize: file.size,
        checksum,
        storageKey,
      });
    } catch (error) {
      await this.firmwareStorage.delete(storageKey);
      throw error;
    }
  }

  async getFirmwareFile(id: string) {
    const firmware = await this.firmwareVersionModel.findById(id);
    if (!firmware) {
      throw new NotFoundException(ADMIN_FIRMWARE_MESSAGES.error.notFound);
    }

    const size = await this.firmwareStorage.getFileSize(firmware.storageKey);
    const stream = this.firmwareStorage.openReadStream(firmware.storageKey);

    return {
      stream,
      fileName: firmware.fileName,
      size,
      checksum: firmware.checksum,
    };
  }

  async removeFirmware(id: string) {
    const firmware = await this.firmwareVersionModel.findByIdAndDelete(id);
    if (!firmware) {
      throw new NotFoundException(ADMIN_FIRMWARE_MESSAGES.error.notFound);
    }

    if (firmware.storageKey) {
      await this.firmwareStorage.delete(firmware.storageKey);
    }
  }

  /** Rollout olustur ve OTA uygun cihazlara guncelleme kaydi ac. */
  async createRollout(dto: FirmwareRolloutDto) {
    const firmware = await this.firmwareVersionModel.findById(dto.firmwareId);
    if (!firmware) {
      throw new NotFoundException(ADMIN_FIRMWARE_MESSAGES.error.notFound);
    }

    const scheduleType = dto.scheduleType ?? RolloutScheduleType.Immediate;
    const scheduledAt = dto.scheduledAt ? new Date(dto.scheduledAt) : undefined;

    if (
      scheduleType === RolloutScheduleType.Scheduled &&
      (!scheduledAt || Number.isNaN(scheduledAt.getTime()))
    ) {
      throw new BadRequestException(ADMIN_FIRMWARE_MESSAGES.error.invalidSchedule);
    }

    const resolved = resolveRolloutTarget(dto);
    const targetDeviceIds = await resolveTargetDeviceIds(
      this.deviceModel,
      resolved,
      dto.targetFirmIds?.map((id) => new Types.ObjectId(id)),
      dto.targetDeviceIds?.map((id) => new Types.ObjectId(id)),
    );

    const devices = await this.deviceModel.find({ _id: { $in: targetDeviceIds } });
    const eligible = filterOtaEligibleDevices(devices, firmware, firmware.channel);

    const due = isRolloutDue(scheduleType, scheduledAt);
    const now = new Date();

    const rollout = await this.firmwareRolloutModel.create({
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
      status: due ? FirmwareUpdateStatus.InProgress : FirmwareUpdateStatus.Pending,
    });

    if (isRolloutDue(scheduleType, scheduledAt) && eligible.length > 0) {
      await this.createPendingUpdateRecords(eligible, firmware, rollout._id);
    }

    return {
      rollout,
      targeted: targetDeviceIds.length,
      eligible: eligible.length,
      skipped: targetDeviceIds.length - eligible.length,
    };
  }

  private async createPendingUpdateRecords(
    devices: DeviceDocument[],
    firmware: FirmwareVersionDocument,
    rolloutId: Types.ObjectId,
  ) {
    const now = new Date();
    const records = devices.map((device) => ({
      deviceId: device._id,
      deviceCode: device.deviceCode,
      firmwareId: firmware._id,
      rolloutId,
      fromVersion: device.currentFirmwareVersion ?? 'unknown',
      toVersion: firmware.version,
      status: FirmwareUpdateStatus.Pending,
      attempt: 1,
      startedAt: now,
    }));

    await this.firmwareUpdateRecordModel.insertMany(records);
  }
}
