import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Firmware, FirmwareDocument } from './firmware.schema';
import { CreateFirmwareDto } from './ota.dto';

@Injectable()
export class OtaService {
  constructor(
    @InjectModel(Firmware.name) private firmwareModel: Model<FirmwareDocument>,
  ) {}

  async check(deviceCode: string, currentVersion: string) {
    const latest = await this.firmwareModel
      .findOne({ active: true })
      .sort({ createdAt: -1 });

    if (!latest || latest.version === currentVersion) {
      return { update: false };
    }

    return {
      update: true,
      version: latest.version,
      url: latest.url,
      sha256: latest.sha256,
    };
  }

  async release(dto: CreateFirmwareDto) {
    return this.firmwareModel.create({ ...dto, active: true });
  }
}
