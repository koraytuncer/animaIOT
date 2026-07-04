import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { MESSAGES } from '../../../common/messages';
import { Gateway, GatewayDocument } from '../schemas/gateway.schema';
import { Device, DeviceDocument } from '../../devices/device.schema';
import { CreateGatewayDto, UpdateGatewayDto } from '../dto/gateways.dto';
import { softDeletePatch } from '../../../common/database/soft-delete.plugin';

@Injectable()
export class GatewaysService {
  constructor(
    @InjectModel(Gateway.name)
    private gatewayModel: Model<GatewayDocument>,
    @InjectModel(Device.name)
    private deviceModel: Model<DeviceDocument>,
  ) {}

  async list() {
    return this.gatewayModel.find().sort({ createdAt: -1 });
  }

  async get(id: string) {
    const gateway = await this.gatewayModel.findById(id);
    if (!gateway) {
      throw new NotFoundException(MESSAGES.admin.gateways.error.notFound);
    }

    const connectedDevices = await this.deviceModel
      .find({ 'lora.gateway': gateway.gatewayCode })
      .select('deviceCode status lastSeenAt assignedToPartnerId')
      .sort({ lastSeenAt: -1 });

    return { gateway, connectedDevices };
  }

  async create(dto: CreateGatewayDto) {
    return this.gatewayModel.create({
      gatewayCode: dto.gatewayCode,
      name: dto.name,
      frequency: dto.frequency,
      location: dto.location,
    });
  }

  async update(id: string, dto: UpdateGatewayDto) {
    const gateway = await this.gatewayModel.findByIdAndUpdate(id, dto, {
      returnDocument: 'after',
    });
    if (!gateway) {
      throw new NotFoundException(MESSAGES.admin.gateways.error.notFound);
    }
    return gateway;
  }

  async remove(id: string) {
    const gateway = await this.gatewayModel.findByIdAndUpdate(id, softDeletePatch());
    if (!gateway) {
      throw new NotFoundException(MESSAGES.admin.gateways.error.notFound);
    }
  }
}
