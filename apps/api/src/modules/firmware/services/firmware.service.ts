import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectConnection, InjectModel } from '@nestjs/mongoose';
import { Connection, Model } from 'mongoose';
import { createHash } from 'crypto';
import { extname } from 'path';
import { UpdateChannel } from '@repo/types';
import { ADMIN_FIRMWARE_MESSAGES } from '../../../common/messages';
import { Device, DeviceDocument } from '../../devices/device.schema';
import { FIRMWARE_ALLOWED_EXTENSIONS } from '../config/firmware-upload.config';
import type { FirmwareUploadFile } from '../types/firmware-upload.types';
import { FirmwareStorageService } from './firmware-storage.service';
import { RolloutService } from './rollout.service';
import { FirmwareVersion, FirmwareVersionDocument } from '../schemas/firmware-version.schema';
import { softDeletePatch } from '../../../common/database/soft-delete.plugin';
import { FirmwareRollout, FirmwareRolloutDocument } from '../schemas/firmware-rollout.schema';
import { FirmwareUpdateRecord, FirmwareUpdateRecordDocument } from '../schemas/firmware-update-record.schema';
import { FirmwareUploadDto } from '../dto/firmware.dto';
import { FirmwareUpdateStatuses } from '../schemas/firmware-rollout.constants';
import { runInTransaction } from '../../../common/database/transaction.helper';

@Injectable()
export class FirmwareService {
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
    private readonly firmwareStorage: FirmwareStorageService,
    private readonly rolloutService: RolloutService,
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
      .populate('assignedToPartnerId', 'name')
      .sort({ deviceCode: 1 });
  }

  async uploadFirmware(dto: FirmwareUploadDto, file: FirmwareUploadFile) {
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
    const firmware = await this.firmwareVersionModel.findByIdAndUpdate(id, softDeletePatch());
    if (!firmware) {
      throw new NotFoundException(ADMIN_FIRMWARE_MESSAGES.error.notFound);
    }
    // Soft delete: kayit ve storage blob'u korunur (geri getirilebilirlik).
    // Fiziksel blob temizligi ileride ayri bir GC gorevine birakildi.
  }

  async listAllRollouts() {
    const rollouts = await this.firmwareRolloutModel
      .find()
      .sort({ createdAt: -1 })
      .limit(200);

    await Promise.all(
      rollouts
        .filter(
          (r) =>
            r.status === FirmwareUpdateStatuses.InProgress ||
            r.status === FirmwareUpdateStatuses.Pending,
        )
        .map((r) => this.rolloutService.syncRolloutProgress(r._id)),
    );

    return this.firmwareRolloutModel.find().sort({ createdAt: -1 }).limit(200);
  }

  async getRolloutDetail(rolloutId: string) {
    const rollout = await this.firmwareRolloutModel.findById(rolloutId);
    if (!rollout) {
      throw new NotFoundException(ADMIN_FIRMWARE_MESSAGES.error.rolloutNotFound);
    }

    await this.rolloutService.syncRolloutProgress(rollout._id);

    const synced = await this.firmwareRolloutModel.findById(rolloutId);
    const records = await this.firmwareUpdateRecordModel
      .find({ rolloutId: rollout._id })
      .sort({ createdAt: -1 });

    return { rollout: synced ?? rollout, records };
  }

  async cancelRollout(rolloutId: string) {
    const rollout = await this.firmwareRolloutModel.findById(rolloutId);
    if (!rollout) {
      throw new NotFoundException(ADMIN_FIRMWARE_MESSAGES.error.rolloutNotFound);
    }

    await runInTransaction(this.connection, async (session) => {
      rollout.status = FirmwareUpdateStatuses.Cancelled;
      rollout.cancelledAt = new Date();
      await rollout.save({ session });

      // Pending kayıtları da iptal et
      await this.firmwareUpdateRecordModel.updateMany(
        {
          rolloutId: rollout._id,
          status: { $in: [FirmwareUpdateStatuses.Pending, FirmwareUpdateStatuses.InProgress] },
        },
        { $set: { status: FirmwareUpdateStatuses.Cancelled } },
        { session },
      );
    });

    return { ok: true };
  }
}

