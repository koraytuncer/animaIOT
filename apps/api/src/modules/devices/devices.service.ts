import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Device, DeviceDocument } from './device.schema';
import { CreateDeviceDto, UpdateDeviceDto } from './devices.dto';
import { FarmsService } from '../farms/farms.service';
import { MESSAGES } from '../../common/messages';

@Injectable()
export class DevicesService {
  constructor(
    @InjectModel(Device.name) private deviceModel: Model<DeviceDocument>,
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
    if (!device) throw new NotFoundException(MESSAGES.devices.error.notFound);
    await this.farmsService.findOne(device.farmId.toString(), userId);
    return device;
  }

  async findByCode(deviceCode: string) {
    return this.deviceModel.findOne({ deviceCode });
  }

  async create(userId: string, dto: CreateDeviceDto) {
    await this.farmsService.findOne(dto.farmId, userId);
    return this.deviceModel.create({
      ...dto,
      farmId: new Types.ObjectId(dto.farmId),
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
    return this.deviceModel.findByIdAndUpdate(id, updates, { new: true });
  }

  async remove(id: string, userId: string) {
    await this.findOne(id, userId);
    await this.deviceModel.findByIdAndDelete(id);
  }

  async updateLastSeen(deviceCode: string) {
    return this.deviceModel.findOneAndUpdate(
      { deviceCode },
      { lastSeenAt: new Date(), status: 'online' },
      { new: true },
    );
  }
}
