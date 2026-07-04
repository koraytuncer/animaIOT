import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ConfigProfile, ConfigProfileDocument } from '../schemas/config-profile.schema';
import { CreateConfigProfileDto, UpdateConfigProfileDto } from '../dto/config-profile.dto';
import { softDeletePatch } from '../../../common/database/soft-delete.plugin';

@Injectable()
export class ConfigProfilesService {
  constructor(
    @InjectModel(ConfigProfile.name)
    private readonly configProfileModel: Model<ConfigProfileDocument>,
  ) {}

  async listProfiles() {
    return this.configProfileModel.find().sort({ createdAt: -1 });
  }

  async getProfile(id: string) {
    const profile = await this.configProfileModel.findById(id);
    if (!profile) {
      throw new NotFoundException('Profil bulunamadı');
    }
    return profile;
  }

  async createProfile(dto: CreateConfigProfileDto) {
    return this.configProfileModel.create({
      profileName: dto.profileName,
      description: dto.description,
      protocol: dto.protocol,
      targetType: dto.targetType,
      targetEndpoint: dto.targetEndpoint,
      intervalSec: dto.intervalSec,
      lora: dto.lora,
      mqtt: dto.mqtt,
      payload: dto.payload,
      retry: dto.retry,
      timeoutSec: dto.timeoutSec,
      updatePolicy: dto.updatePolicy,
      updateChannel: dto.updateChannel,
    });
  }

  async updateProfile(id: string, dto: UpdateConfigProfileDto) {
    const profile = await this.configProfileModel.findByIdAndUpdate(id, dto, {
      returnDocument: 'after',
    });
    if (!profile) {
      throw new NotFoundException('Profil bulunamadı');
    }
    return profile;
  }

  async removeProfile(id: string) {
    const profile = await this.configProfileModel.findByIdAndUpdate(id, softDeletePatch());
    if (!profile) {
      throw new NotFoundException('Profil bulunamadı');
    }
    return { success: true };
  }
}
