import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectConnection, InjectModel } from '@nestjs/mongoose';
import { Connection, Model } from 'mongoose';
import { createHash } from 'crypto';
import { createReadStream } from 'fs';
import { pipeline } from 'stream/promises';
import { UpdateChannel } from '@repo/types';
import { ADMIN_FIRMWARE_MESSAGES } from '../../../common/messages';
import { Device, DeviceDocument } from '../../devices/device.schema';
import { isAllowedFirmwareFileName } from '../config/firmware-upload.config';
import type { FirmwareUploadFile } from '../types/firmware-upload.types';
import { FirmwareStorageService } from './firmware-storage.service';
import { RolloutService } from './rollout.service';
import { FirmwareVersion, FirmwareVersionDocument } from '../schemas/firmware-version.schema';
import { softDeletePatch } from '../../../common/database/soft-delete.plugin';
import { FirmwareRollout, FirmwareRolloutDocument } from '../schemas/firmware-rollout.schema';
import { FirmwareUpdateRecord, FirmwareUpdateRecordDocument } from '../schemas/firmware-update-record.schema';
import { FirmwareUploadDto } from '../dto/firmware.dto';
import { FirmwareUpdateStatuses } from '../schemas/firmware-rollout.constants';
import { ACTIVE_UPDATE_STATUSES } from '../utils/firmware-rollout.helper';

/** Firmware detayinda donen rollout / gecmis kaydi ust siniri. */
const FIRMWARE_DETAIL_LIST_LIMIT = 200;
/** Rollout detayinda donen cihaz kaydi ust siniri. */
const ROLLOUT_RECORDS_LIMIT = 1000;

/** Dosyanin SHA-256'sini akitarak hesaplar (dosya bellege alinmaz). */
async function sha256OfFile(filePath: string): Promise<string> {
  const hash = createHash('sha256');
  await pipeline(createReadStream(filePath), hash);
  return hash.digest('hex');
}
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
      .sort({ createdAt: -1 })
      .limit(FIRMWARE_DETAIL_LIST_LIMIT);

    const updateRecords = await this.firmwareUpdateRecordModel
      .find({ firmwareId: firmware._id })
      .sort({ createdAt: -1 })
      .limit(FIRMWARE_DETAIL_LIST_LIMIT);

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
    // Uzanti multer fileFilter'da da kontrol edilir; servis dogrudan cagrilirsa diye tekrar
    if (!isAllowedFirmwareFileName(file.originalname)) {
      throw new BadRequestException(ADMIN_FIRMWARE_MESSAGES.error.invalidFileType);
    }

    const duplicate = await this.firmwareVersionModel.findOne({
      version: dto.version,
      hardwareType: dto.hardwareType,
    });
    if (duplicate) {
      throw new ConflictException(ADMIN_FIRMWARE_MESSAGES.error.duplicateVersion);
    }

    // Dosya diskte (multer diskStorage) — SHA-256 akitilarak hesaplanir
    const checksum = await sha256OfFile(file.path);

    // Admin beklenen ozeti verdiyse yukleme sirasindaki bozulma/yanlis dosya burada yakalanir.
    // NOT: Bu butunluk kontroludur; imza dogrulamasi (kod imzalama) degildir.
    if (dto.expectedSha256 && dto.expectedSha256.toLowerCase() !== checksum) {
      throw new BadRequestException(ADMIN_FIRMWARE_MESSAGES.error.checksumMismatch);
    }

    const storageKey = this.firmwareStorage.buildStorageKey(
      dto.hardwareType,
      dto.version,
      file.originalname,
    );

    await this.firmwareStorage.saveFromPath(file.path, storageKey);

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

  /**
   * Rollout listesi. Sayaclar ack aninda atomik $inc ile guncel tutuldugu icin liste
   * okumasinda her aktif rollout icin yeniden sayim yapilmaz (onceden liste basina N tarama vardi).
   */
  async listAllRollouts() {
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
      .sort({ createdAt: -1 })
      .limit(ROLLOUT_RECORDS_LIMIT);

    return { rollout: synced ?? rollout, records };
  }

  /**
   * Rollout iptali — yalnizca bekleyen/devam eden rollout iptal edilebilir. Tamamlanmis
   * (success/failed) veya zaten iptal edilmis rollout'un durumu degistirilmez.
   */
  async cancelRollout(rolloutId: string) {
    const now = new Date();

    const cancelled = await runInTransaction(this.connection, async (session) => {
      const rollout = await this.firmwareRolloutModel.findOneAndUpdate(
        { _id: rolloutId, status: { $in: ACTIVE_UPDATE_STATUSES } },
        { $set: { status: FirmwareUpdateStatuses.Cancelled, cancelledAt: now } },
        { session, returnDocument: 'after' },
      );
      if (!rollout) return false;

      // Bekleyen/devam eden cihaz kayitlarini da iptal et
      await this.firmwareUpdateRecordModel.updateMany(
        { rolloutId: rollout._id, status: { $in: ACTIVE_UPDATE_STATUSES } },
        { $set: { status: FirmwareUpdateStatuses.Cancelled, completedAt: now } },
        { session },
      );
      return true;
    });

    if (!cancelled) {
      const exists = await this.firmwareRolloutModel.exists({ _id: rolloutId });
      if (!exists) {
        throw new NotFoundException(ADMIN_FIRMWARE_MESSAGES.error.rolloutNotFound);
      }
      throw new BadRequestException(ADMIN_FIRMWARE_MESSAGES.error.rolloutNotCancellable);
    }

    return { ok: true };
  }
}
