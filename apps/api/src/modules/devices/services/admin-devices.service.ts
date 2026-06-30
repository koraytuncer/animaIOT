import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectConnection, InjectModel } from '@nestjs/mongoose';
import { Connection, Model, Types } from 'mongoose';
import { Device, DeviceDocument } from '../device.schema';
import { Animal, AnimalDocument } from '../../animals/animal.schema';
import { Assignment, AssignmentDocument } from '../../assignments/assignment.schema';
import { MESSAGES } from '../../../common/messages';
import { DeviceConfigService } from './device-config.service';
import { generateDeviceSecret } from '../utils/device-secret.util';
import { runInTransaction } from '../../../common/database/transaction.helper';
import {
  AdminBulkCreateDeviceDto,
  AdminCreateDeviceDto,
  AdminUpdateDeviceDto,
  BulkDeviceConfigDto,
  DeviceConfigDto,
  FirmwareUpdateDto,
  UnassignDeviceDto,
} from '../dto/admin-device.dto';

@Injectable()
export class AdminDevicesService {
  constructor(
    @InjectModel(Device.name) private deviceModel: Model<DeviceDocument>,
    @InjectModel(Animal.name) private animalModel: Model<AnimalDocument>,
    @InjectModel(Assignment.name)
    private assignmentModel: Model<AssignmentDocument>,
    @InjectConnection() private connection: Connection,
    private readonly deviceConfigService: DeviceConfigService,
  ) {}

  async listDevices() {
    return this.deviceModel
      .find()
      .sort({ createdAt: -1 })
      .populate('assignedToFirmId', 'name')
      .populate('configProfileId', 'profileName updatePolicy updateChannel');
  }

  async createDevice(dto: AdminCreateDeviceDto) {
    return this.deviceModel.create({
      deviceCode: dto.deviceCode,
      hardwareId: dto.hardwareId,
      status: dto.status || 'offline',
      hardwareType: dto.hardwareType,
      assignedToFirmId: dto.assignedToFirmId
        ? new Types.ObjectId(dto.assignedToFirmId)
        : undefined,
      targetEndpoint: dto.targetEndpoint,
      deviceSecret: generateDeviceSecret(),
    });
  }

  async bulkCreateDevices(dto: AdminBulkCreateDeviceDto) {
    const { prefix, batchCode, count, assignedToFirmId, hardwareType, targetEndpoint } = dto;

    const existingDevices = await this.deviceModel.find(
      { deviceCode: new RegExp(`^${prefix}-${batchCode}-\\d+$`) },
      { deviceCode: 1 },
    );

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
        assignedToFirmId: assignedToFirmId
          ? new Types.ObjectId(assignedToFirmId)
          : undefined,
        hardwareType,
        targetEndpoint,
        deviceSecret: generateDeviceSecret(),
      });
    }

    return this.deviceModel.insertMany(devicesToCreate);
  }

  async getDevice(id: string) {
    const device = await this.deviceModel
      .findById(id)
      .populate('assignedToFirmId', 'name email')
      .populate('configProfileId', 'profileName updatePolicy updateChannel');
    if (!device) throw new NotFoundException(MESSAGES.devices.error.notFound);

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
    const updates = this.normalizeDeviceFields(dto);
    if (dto.assignedToFirmId) {
      updates.assignedToFirmId = new Types.ObjectId(dto.assignedToFirmId);
    }
    if (dto.currentFirmwareId) {
      updates.currentFirmwareId = new Types.ObjectId(dto.currentFirmwareId);
    }
    const device = await this.deviceModel.findByIdAndUpdate(id, updates, {
      returnDocument: 'after',
    });
    if (!device) throw new NotFoundException(MESSAGES.devices.error.notFound);
    return device;
  }

  async removeDevice(id: string) {
    await runInTransaction(this.connection, async (session) => {
      const device = await this.deviceModel.findById(id).session(session);
      if (!device) throw new NotFoundException(MESSAGES.devices.error.notFound);

      const activeAssignment = await this.assignmentModel
        .findOne({ deviceId: device._id, endDate: null })
        .session(session);
      if (activeAssignment) {
        throw new ConflictException(MESSAGES.devices.error.hasActiveAssignment);
      }

      await this.deviceModel.findByIdAndDelete(id, { session });
    });
  }

  async updateConfig(id: string, dto: DeviceConfigDto) {
    return this.deviceConfigService.applyToDevice(id, dto);
  }

  async updateFirmware(id: string, dto: FirmwareUpdateDto) {
    const device = await this.deviceModel.findByIdAndUpdate(
      id,
      { currentFirmwareVersion: dto.firmwareVersion },
      { returnDocument: 'after' },
    );
    if (!device) throw new NotFoundException(MESSAGES.devices.error.notFound);
    return device;
  }

  async bulkUpdateConfig(dto: BulkDeviceConfigDto) {
    return this.deviceConfigService.applyBulk(dto);
  }

  async unassignFromFirm(deviceId: string, dto: UnassignDeviceDto) {
    const device = await this.deviceModel.findById(deviceId);
    if (!device) throw new NotFoundException(MESSAGES.devices.error.notFound);
    if (!device.assignedToFirmId) {
      throw new NotFoundException(MESSAGES.devices.error.notAssignedToFirm);
    }

    device.assignedToFirmId = undefined;
    if (dto.reason) device.unassignReason = dto.reason;
    device.unassignedAt = new Date();
    await device.save();

    return device;
  }

  private normalizeDeviceFields(dto: AdminUpdateDeviceDto): Record<string, unknown> {
    const updates: Record<string, unknown> = { ...dto };

    if (dto.firmwareVersion !== undefined) {
      updates.currentFirmwareVersion = dto.firmwareVersion;
      delete updates.firmwareVersion;
    }
    if (dto.firmwareMode !== undefined) {
      updates.updatePolicy = dto.firmwareMode;
      delete updates.firmwareMode;
    }
    if (dto.updatePolicy !== undefined) {
      updates.updatePolicy = dto.updatePolicy;
    }

    return updates;
  }
}
