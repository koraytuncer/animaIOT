import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { randomBytes } from 'crypto';
import { FirmaStatus } from '@repo/types';
import { Firma, FirmaDocument } from '../firms/firma.schema';
import { Device, DeviceDocument } from '../devices/device.schema';
import { Animal, AnimalDocument } from '../animals/animal.schema';
import { Assignment, AssignmentDocument } from '../assignments/assignment.schema';
import {
  UpdateFirmDto,
  AssignDevicesDto,
  AdminCreateDeviceDto,
  AdminBulkCreateDeviceDto,
  AdminUpdateDeviceDto,
  DeviceConfigDto,
  FirmwareUpdateDto,
  UnassignDeviceDto,
  BulkDeviceConfigDto,
} from './admin.dto';
import { MESSAGES } from '../../common/messages';

@Injectable()
export class AdminService {
  constructor(
    @InjectModel(Firma.name) private firmaModel: Model<FirmaDocument>,
    @InjectModel(Device.name) private deviceModel: Model<DeviceDocument>,
    @InjectModel(Animal.name) private animalModel: Model<AnimalDocument>,
    @InjectModel(Assignment.name)
    private assignmentModel: Model<AssignmentDocument>,
  ) {}

  // --- Firmalar ---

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

  async unassignDevice(deviceId: string, dto: UnassignDeviceDto) {
    const device = await this.deviceModel.findById(deviceId);
    if (!device) throw new NotFoundException(MESSAGES.devices.error.notFound);
    if (!device.assignedToFirmId) {
      throw new NotFoundException(MESSAGES.devices.error.notAssignedToFirm);
    }

    device.assignedToFirmId = undefined;
    // Neden opsiyonel — yalnizca gonderildiyse kaydet
    if (dto.reason) device.unassignReason = dto.reason;
    device.unassignedAt = new Date();
    await device.save();

    return device;
  }

  // --- Cihazlar ---

  async listDevices() {
    return this.deviceModel
      .find()
      .sort({ createdAt: -1 })
      .populate('assignedToFirmId', 'name')
      .populate('configProfileId', 'profileName');
  }

  async createDevice(dto: AdminCreateDeviceDto) {
    return this.deviceModel.create({
      deviceCode: dto.deviceCode,
      hardwareId: dto.hardwareId,
      status: dto.status || 'offline',
      assignedToFirmId: dto.assignedToFirmId
        ? new Types.ObjectId(dto.assignedToFirmId)
        : undefined,
      targetEndpoint: dto.targetEndpoint,
    });
  }

  async bulkCreateDevices(dto: AdminBulkCreateDeviceDto) {
    const { prefix, batchCode, count, assignedToFirmId, targetEndpoint } = dto;

    const existingDevices = await this.deviceModel.find({
      deviceCode: new RegExp(`^${prefix}-${batchCode}-\\d+$`),
    }, { deviceCode: 1 });

    let maxNum = 0;
    for (const device of existingDevices) {
      const parts = device.deviceCode.split('-');
      const numStr = parts[parts.length - 1];
      const num = parseInt(numStr, 10);
      if (!isNaN(num) && num > maxNum) {
        maxNum = num;
      }
    }

    const startIndex = maxNum + 1;
    const devicesToCreate: Partial<Device>[] = [];

    for (let i = 0; i < count; i++) {
      const currentNum = startIndex + i;
      const paddedNum = String(currentNum).padStart(4, '0');
      const deviceCode = `${prefix}-${batchCode}-${paddedNum}`;

      devicesToCreate.push({
        deviceCode,
        status: 'offline',
        assignedToFirmId: assignedToFirmId ? new Types.ObjectId(assignedToFirmId) : undefined,
        targetEndpoint,
      });
    }

    return this.deviceModel.insertMany(devicesToCreate);
  }

  async getDevice(id: string) {
    const device = await this.deviceModel
      .findById(id)
      .populate('assignedToFirmId', 'name email')
      .populate('configProfileId', 'profileName');
    if (!device) throw new NotFoundException(MESSAGES.devices.error.notFound);

    // Bağlı hayvan (aktif atama üzerinden)
    const activeAssignment = await this.assignmentModel.findOne({
      deviceId: device._id,
      endDate: null,
    });
    let animal: { earTag: string; name?: string } | null = null;
    if (activeAssignment) {
      const a = await this.animalModel.findById(activeAssignment.animalId);
      if (a) animal = { earTag: a.earTag, name: a.name };
    }

    return { device, animal };
  }

  async updateDevice(id: string, dto: AdminUpdateDeviceDto) {
    const updates: Record<string, unknown> = { ...dto };
    if (dto.assignedToFirmId) {
      updates.assignedToFirmId = new Types.ObjectId(dto.assignedToFirmId);
    }
    const device = await this.deviceModel.findByIdAndUpdate(id, updates, {
      returnDocument: 'after',
    });
    if (!device) throw new NotFoundException(MESSAGES.devices.error.notFound);
    return device;
  }

  async removeDevice(id: string) {
    const device = await this.deviceModel.findByIdAndDelete(id);
    if (!device) throw new NotFoundException(MESSAGES.devices.error.notFound);
  }

  async updateConfig(id: string, dto: DeviceConfigDto) {
    const updates: Record<string, unknown> = { ...dto };
    if (dto.configProfileId) {
      updates.configProfileId = new Types.ObjectId(dto.configProfileId);
    } else if (dto.configProfileId === null) {
      updates.configProfileId = null;
    }
    const device = await this.deviceModel.findByIdAndUpdate(id, updates, {
      returnDocument: 'after',
    });
    if (!device) throw new NotFoundException(MESSAGES.devices.error.notFound);
    return device;
  }

  async updateFirmware(id: string, dto: FirmwareUpdateDto) {
    const device = await this.deviceModel.findByIdAndUpdate(
      id,
      { firmwareVersion: dto.firmwareVersion },
      { returnDocument: 'after' },
    );
    if (!device) throw new NotFoundException(MESSAGES.devices.error.notFound);
    return device;
  }

  async bulkUpdateConfig(dto: BulkDeviceConfigDto) {
    console.log('Backend bulkUpdateConfig DTO:', dto);
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { deviceIds, ...config } = dto;
    // Sadece gönderilen (undefined olmayan) alanları güncelle
    const updateFields: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(config)) {
      if (value !== undefined) {
        if (key === 'configProfileId') {
          updateFields[key] = value ? new Types.ObjectId(value as string) : null;
        } else {
          updateFields[key] = value;
        }
      }
    }
    const result = await this.deviceModel.updateMany(
      { _id: { $in: deviceIds.map((id) => new Types.ObjectId(id)) } },
      { $set: updateFields },
    );
    return { updated: result.modifiedCount };
  }
}
