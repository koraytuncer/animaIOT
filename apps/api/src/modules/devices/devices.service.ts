import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Device, DeviceDocument, DeviceStatus } from './device.schema';
import { CreateDeviceDto, UpdateDeviceDto } from './dto/devices.dto';
import { Assignment, AssignmentDocument } from '../assignments/assignment.schema';
import { FarmsService } from '../farms/farms.service';
import { MESSAGES } from '../../common/messages';

@Injectable()
export class DevicesService {
  constructor(
    @InjectModel(Device.name) private deviceModel: Model<DeviceDocument>,
    @InjectModel(Assignment.name)
    private assignmentModel: Model<AssignmentDocument>,
    private farmsService: FarmsService,
  ) {}

  async findAll(userId: string, farmId?: string) {
    if (farmId) {
      await this.farmsService.findOne(farmId, userId);
      return this.deviceModel.find({ farmId: new Types.ObjectId(farmId) });
    }
    const farmIds = await this.farmsService.getUserFarmIds(userId);
    return this.deviceModel.find({ farmId: { $in: farmIds } });
  }

  /** Sahiplik doğrulamalı tekil erişim — diğer modüller de bunu kullanır. */
  async findOne(id: string, userId: string) {
    const device = await this.deviceModel.findById(id);
    if (!device || !device.farmId) {
      throw new NotFoundException(MESSAGES.devices.error.notFound);
    }
    await this.farmsService.findOne(device.farmId.toString(), userId);
    return device;
  }

  async findByCode(deviceCode: string) {
    return this.deviceModel.findOne({ deviceCode });
  }

  async findByCodeOrHardwareId(identifier: string) {
    // 1. Try to find by deviceCode directly
    let device = await this.deviceModel.findOne({ deviceCode: identifier });
    if (device) return device;

    // 2. Try to find by hardwareId (previously paired)
    device = await this.deviceModel.findOne({ hardwareId: identifier });
    if (device) return device;

    // 3. Not paired yet! Find the oldest registered device without a hardwareId
    device = await this.deviceModel.findOne({
      $or: [
        { hardwareId: { $exists: false } },
        { hardwareId: null },
      ],
    }).sort({ createdAt: 1 });

    if (device) {
      device.hardwareId = identifier;
      await device.save();
      return device;
    }

    return null;
  }

  async create(userId: string, dto: CreateDeviceDto) {
    await this.farmsService.findOne(dto.farmId, userId);
    return this.deviceModel.create({
      ...dto,
      farmId: new Types.ObjectId(dto.farmId),
      status: dto.status ?? DeviceStatus.Offline,
    });
  }

  async update(id: string, userId: string, dto: UpdateDeviceDto) {
    await this.findOne(id, userId);
    const { farmId, ...rest } = dto;
    const updates: Record<string, unknown> = { ...rest };
    if (farmId) {
      // Devredilen çiftlik de aynı kullanıcıya ait olmalı
      await this.farmsService.findOne(farmId, userId);
      updates.farmId = new Types.ObjectId(farmId);
    }
    return this.deviceModel.findByIdAndUpdate(id, updates, { returnDocument: 'after' });
  }

  async remove(id: string, userId: string) {
    await this.findOne(id, userId);
    const hasActiveAssignment = await this.assignmentModel.exists({
      deviceId: new Types.ObjectId(id),
      endDate: null,
    });
    if (hasActiveAssignment) {
      throw new BadRequestException(MESSAGES.devices.error.hasActiveAssignment);
    }
    await this.deviceModel.findByIdAndDelete(id);
  }

  async updateLastSeen(deviceCode: string) {
    return this.deviceModel.findOneAndUpdate(
      { deviceCode },
      { lastSeenAt: new Date(), status: 'online' },
      { returnDocument: 'after' },
    );
  }
}
