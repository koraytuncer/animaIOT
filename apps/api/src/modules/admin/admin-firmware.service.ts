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
import { ADMIN_FIRMWARE_MESSAGES } from '../../common/messages';
import { FIRMWARE_ALLOWED_EXTENSIONS } from './firmware-upload.config';
import { FirmwareStorageService } from './firmware-storage.service';
import { FirmwareVersion, FirmwareVersionDocument } from './schemas/firmware-version.schema';
import { FirmwareRollout, FirmwareRolloutDocument } from './schemas/firmware-rollout.schema';
import { FirmwareUpdateRecord, FirmwareUpdateRecordDocument } from './schemas/firmware-update-record.schema';
import { FirmwareUploadDto, FirmwareRolloutDto } from './admin-new.dto';

@Injectable()
export class AdminFirmwareService {
  constructor(
    @InjectModel(FirmwareVersion.name)
    private firmwareVersionModel: Model<FirmwareVersionDocument>,
    @InjectModel(FirmwareRollout.name)
    private firmwareRolloutModel: Model<FirmwareRolloutDocument>,
    @InjectModel(FirmwareUpdateRecord.name)
    private firmwareUpdateRecordModel: Model<FirmwareUpdateRecordDocument>,
    private readonly firmwareStorage: FirmwareStorageService,
  ) {}

  /** Tum firmware versiyonlarini listele. */
  async listFirmware() {
    return this.firmwareVersionModel.find().sort({ createdAt: -1 });
  }

  /** Firmware detayini rollout ve guncelleme kayitlariyla birlikte getir. */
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

  /** Yeni firmware versiyonu yukle — binary diske, meta veritabanina. */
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
        description: dto.description,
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

  /** Firmware binary dosyasini indirmek icin stream bilgisi. */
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

  /** Firmware versiyonunu sil — kayit ve disk dosyasi. */
  async removeFirmware(id: string) {
    const firmware = await this.firmwareVersionModel.findByIdAndDelete(id);
    if (!firmware) {
      throw new NotFoundException(ADMIN_FIRMWARE_MESSAGES.error.notFound);
    }

    if (firmware.storageKey) {
      await this.firmwareStorage.delete(firmware.storageKey);
    }
  }

  /** Yeni firmware rollout (dagitim) olustur. */
  async createRollout(dto: FirmwareRolloutDto) {
    const firmware = await this.firmwareVersionModel.findById(dto.firmwareId);
    if (!firmware) {
      throw new NotFoundException(ADMIN_FIRMWARE_MESSAGES.error.notFound);
    }

    return this.firmwareRolloutModel.create({
      firmwareId: new Types.ObjectId(dto.firmwareId),
      firmwareVersion: firmware.version,
      targetFirmIds: dto.targetFirmIds?.map((id) => new Types.ObjectId(id)),
      targetDeviceIds: dto.targetDeviceIds?.map((id) => new Types.ObjectId(id)),
      scheduledAt: dto.scheduledAt ? new Date(dto.scheduledAt) : undefined,
    });
  }
}

