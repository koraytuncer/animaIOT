import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { randomBytes } from 'crypto';
import { FirmaStatus } from '@repo/types';
import { Firma, FirmaDocument } from '../firma.schema';
import { Device, DeviceDocument } from '../../devices/device.schema';
import { UpdateFirmDto, AssignDevicesDto } from '../dto/admin-firms.dto';
import { MESSAGES } from '../../../common/messages';

@Injectable()
export class AdminFirmsService {
  constructor(
    @InjectModel(Firma.name) private firmaModel: Model<FirmaDocument>,
    @InjectModel(Device.name) private deviceModel: Model<DeviceDocument>,
  ) {}

  async listFirms() {
    const firmas = await this.firmaModel.find().sort({ createdAt: -1 });
    return Promise.all(
      firmas.map(async (f) => ({
        ...f.toObject(),
        deviceCount: await this.deviceModel.countDocuments({
          assignedToFirmId: f._id,
        }),
      })),
    );
  }

  async getFirm(id: string) {
    const firma = await this.firmaModel.findById(id);
    if (!firma) throw new NotFoundException(MESSAGES.firms.error.notFound);
    const devices = await this.deviceModel
      .find({ assignedToFirmId: firma._id })
      .sort({ createdAt: -1 });
    return { firma: firma.toObject(), devices };
  }

  async approveFirm(id: string) {
    const firma = await this.firmaModel.findByIdAndUpdate(
      id,
      { status: FirmaStatus.Active },
      { returnDocument: 'after' },
    );
    if (!firma) throw new NotFoundException(MESSAGES.firms.error.notFound);
    return firma;
  }

  async updateFirm(id: string, dto: UpdateFirmDto) {
    const firma = await this.firmaModel.findByIdAndUpdate(id, dto, {
      returnDocument: 'after',
    });
    if (!firma) throw new NotFoundException(MESSAGES.firms.error.notFound);
    return firma;
  }

  async regenerateApiKey(id: string) {
    const firma = await this.firmaModel.findByIdAndUpdate(
      id,
      {
        apiKey: `ak_${randomBytes(24).toString('hex')}`,
        webhookSecret: `whsec_${randomBytes(24).toString('hex')}`,
      },
      { returnDocument: 'after' },
    );
    if (!firma) throw new NotFoundException(MESSAGES.firms.error.notFound);
    return { apiKey: firma.apiKey, webhookSecret: firma.webhookSecret };
  }

  async assignDevices(firmaId: string, dto: AssignDevicesDto) {
    const firma = await this.firmaModel.findById(firmaId);
    if (!firma) throw new NotFoundException(MESSAGES.firms.error.notFound);
    await this.deviceModel.updateMany(
      { _id: { $in: dto.deviceIds.map((d) => new Types.ObjectId(d)) } },
      {
        $set: { assignedToFirmId: firma._id },
        $unset: { unassignReason: '', unassignedAt: '' },
      },
    );
    return { assigned: dto.deviceIds.length };
  }
}
