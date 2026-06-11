import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Device, DeviceDocument } from './device.schema';
import { CreateDeviceDto, UpdateDeviceDto } from './devices.dto';

@Injectable()
export class DevicesService {
  constructor(
    @InjectModel(Device.name) private deviceModel: Model<DeviceDocument>,
  ) {}

  async findAll() {
    return this.deviceModel.find();
  }

  async findOne(id: string) {
    const device = await this.deviceModel.findById(id);
    if (!device) throw new NotFoundException('Device not found');
    return device;
  }

  async findByCode(deviceCode: string) {
    return this.deviceModel.findOne({ deviceCode });
  }

  async create(dto: CreateDeviceDto) {
    return this.deviceModel.create(dto);
  }

  async update(id: string, dto: UpdateDeviceDto) {
    await this.findOne(id);
    return this.deviceModel.findByIdAndUpdate(id, dto, { new: true });
  }

  async remove(id: string) {
    await this.findOne(id);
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
