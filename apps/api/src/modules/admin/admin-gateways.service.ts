import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Gateway, GatewayDocument } from './schemas/gateway.schema';
import { Device, DeviceDocument } from '../devices/device.schema';
import { CreateGatewayDto, UpdateGatewayDto } from './admin-new.dto';

@Injectable()
export class AdminGatewaysService {
  constructor(
    @InjectModel(Gateway.name)
    private gatewayModel: Model<GatewayDocument>,
    @InjectModel(Device.name)
    private deviceModel: Model<DeviceDocument>,
  ) {}

  /** Tum gateway'leri listele. */
  async listGateways() {
    return this.gatewayModel.find().sort({ createdAt: -1 });
  }

  /** Gateway detayini bagli cihazlarla birlikte getir. */
  async getGateway(id: string) {
    const gateway = await this.gatewayModel.findById(id);
    if (!gateway) {
      throw new NotFoundException('Gateway bulunamadi');
    }

    // Bu gateway'e bagli cihazlari bul (lora.gateway alani eslesen)
    const connectedDevices = await this.deviceModel
      .find({ 'lora.gateway': gateway.gatewayCode })
      .select('deviceCode status lastSeenAt assignedToFirmId')
      .sort({ lastSeenAt: -1 });

    return { gateway, connectedDevices };
  }

  /** Yeni gateway olustur. */
  async createGateway(dto: CreateGatewayDto) {
    return this.gatewayModel.create({
      gatewayCode: dto.gatewayCode,
      name: dto.name,
      frequency: dto.frequency,
      location: dto.location,
    });
  }

  /** Gateway guncelle. */
  async updateGateway(id: string, dto: UpdateGatewayDto) {
    const gateway = await this.gatewayModel.findByIdAndUpdate(id, dto, {
      returnDocument: 'after',
    });
    if (!gateway) {
      throw new NotFoundException('Gateway bulunamadi');
    }
    return gateway;
  }

  /** Gateway sil. */
  async removeGateway(id: string) {
    const gateway = await this.gatewayModel.findByIdAndDelete(id);
    if (!gateway) {
      throw new NotFoundException('Gateway bulunamadi');
    }
  }
}
