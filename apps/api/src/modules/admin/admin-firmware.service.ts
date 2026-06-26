import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { createHash } from 'crypto';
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
  ) {}

  /** Tum firmware versiyonlarini listele. */
  async listFirmware() {
    return this.firmwareVersionModel.find().sort({ createdAt: -1 });
  }

  /** Firmware detayini rollout ve guncelleme kayitlariyla birlikte getir. */
  async getFirmware(id: string) {
    const firmware = await this.firmwareVersionModel.findById(id);
    if (!firmware) {
      throw new NotFoundException('Firmware bulunamadi');
    }

    const rollouts = await this.firmwareRolloutModel
      .find({ firmwareId: firmware._id })
      .sort({ createdAt: -1 });

    const updateRecords = await this.firmwareUpdateRecordModel
      .find({ firmwareId: firmware._id })
      .sort({ createdAt: -1 });

    return { firmware, rollouts, updateRecords };
  }

  /** Yeni firmware versiyonu yukle (meta veri kaydi). */
  async uploadFirmware(
    dto: FirmwareUploadDto,
    file?: { originalname: string; size: number; buffer: Buffer },
  ) {
    const fileName = file?.originalname ?? `firmware-${dto.version}.bin`;
    const fileSize = file?.size ?? 0;
    // Dosya varsa gercek checksum hesapla, yoksa placeholder
    const checksum = file
      ? createHash('sha256').update(file.buffer).digest('hex')
      : 'placeholder-checksum';

    return this.firmwareVersionModel.create({
      version: dto.version,
      hardwareType: dto.hardwareType,
      description: dto.description,
      fileName,
      fileSize,
      checksum,
    });
  }

  /** Firmware versiyonunu sil. */
  async removeFirmware(id: string) {
    const firmware = await this.firmwareVersionModel.findByIdAndDelete(id);
    if (!firmware) {
      throw new NotFoundException('Firmware bulunamadi');
    }
  }

  /** Yeni firmware rollout (dagitim) olustur. */
  async createRollout(dto: FirmwareRolloutDto) {
    const firmware = await this.firmwareVersionModel.findById(dto.firmwareId);
    if (!firmware) {
      throw new NotFoundException('Firmware bulunamadi');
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
