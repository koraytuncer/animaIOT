import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Device, DeviceDocument, DeviceStatus } from './device.schema';
import { CreateDeviceDto, UpdateDeviceDto } from './dto/devices.dto';
import { Assignment, AssignmentDocument } from '../assignments/assignment.schema';
import { FarmsService } from '../farms/farms.service';
import { MESSAGES } from '../../common/messages';
import { issueDeviceSecret } from './utils/device-secret.util';
import { softDeletePatch } from '../../common/database/soft-delete.plugin';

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
      return this.deviceModel.find({ farmId }).select('-deviceSecret');
    }
    const farmIds = await this.farmsService.getUserFarmIds(userId);
    return this.deviceModel.find({ farmId: { $in: farmIds } }).select('-deviceSecret');
  }

  /** Sahiplik doğrulamalı tekil erişim — diğer modüller de bunu kullanır. */
  async findOne(id: string, userId: string) {
    const device = await this.deviceModel.findById(id).select('-deviceSecret');
    if (!device || !device.farmId) {
      throw new NotFoundException(MESSAGES.devices.error.notFound);
    }
    await this.farmsService.findOne(device.farmId.toString(), userId);
    return device;
  }

  async findByCode(deviceCode: string) {
    return this.deviceModel.findOne({ deviceCode });
  }

  async create(userId: string, dto: CreateDeviceDto) {
    await this.farmsService.findOne(dto.farmId, userId);
    const { raw, hash } = issueDeviceSecret();
    const device = await this.deviceModel.create({
      ...dto,
      farmId: dto.farmId,
      status: dto.status ?? DeviceStatus.Offline,
      deviceSecret: hash,
    });
    return { ...device.toObject(), deviceSecret: raw };
  }

  async update(id: string, userId: string, dto: UpdateDeviceDto) {
    await this.findOne(id, userId);
    const { farmId, ...rest } = dto;
    const updates: Record<string, unknown> = { ...rest };
    if (farmId) {
      // Devredilen çiftlik de aynı kullanıcıya ait olmalı
      await this.farmsService.findOne(farmId, userId);
      updates.farmId = farmId;
    }
    return this.deviceModel.findByIdAndUpdate(id, updates, { returnDocument: 'after' });
  }

  async remove(id: string, userId: string) {
    await this.findOne(id, userId);
    const hasActiveAssignment = await this.assignmentModel.exists({
      deviceId: id,
      endDate: null,
    });
    if (hasActiveAssignment) {
      throw new BadRequestException(MESSAGES.devices.error.hasActiveAssignment);
    }
    // Soft delete — kayit korunur, sorgulardan otomatik dislanir
    await this.deviceModel.findByIdAndUpdate(id, softDeletePatch(userId));
  }

  async updateLastSeen(deviceCode: string) {
    return this.deviceModel.findOneAndUpdate(
      { deviceCode },
      { lastSeenAt: new Date(), status: 'online' },
      { returnDocument: 'after' },
    );
  }
}
