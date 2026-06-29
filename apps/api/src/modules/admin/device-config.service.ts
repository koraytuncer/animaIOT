import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import {
  ConfigApplyMode,
  ConfigSource,
  UpdatePolicy,
} from '@repo/types';
import { MESSAGES } from '../../common/messages';
import { Device, DeviceDocument } from '../devices/device.schema';
import { ConfigProfile, ConfigProfileDocument } from './schemas/config-profile.schema';
import { BulkDeviceConfigDto, DeviceConfigDto } from './admin.dto';

const RUNTIME_CONFIG_KEYS = [
  'protocol',
  'targetType',
  'targetEndpoint',
  'intervalSec',
  'lora',
  'mqtt',
  'payload',
  'retry',
  'timeoutSec',
] as const;

type RuntimeConfigKey = (typeof RUNTIME_CONFIG_KEYS)[number];

@Injectable()
export class DeviceConfigService {
  constructor(
    @InjectModel(Device.name)
    private readonly deviceModel: Model<DeviceDocument>,
    @InjectModel(ConfigProfile.name)
    private readonly configProfileModel: Model<ConfigProfileDocument>,
  ) {}

  async applyToDevice(deviceId: string, dto: DeviceConfigDto) {
    const updates = await this.buildUpdates(dto);
    const device = await this.deviceModel.findByIdAndUpdate(deviceId, updates, {
      returnDocument: 'after',
    });
    if (!device) {
      throw new NotFoundException(MESSAGES.devices.error.notFound);
    }
    return device;
  }

  async applyBulk(dto: BulkDeviceConfigDto) {
    const { deviceIds, ...config } = dto;
    const updates = await this.buildUpdates(config);

    const result = await this.deviceModel.updateMany(
      { _id: { $in: deviceIds.map((id) => new Types.ObjectId(id)) } },
      { $set: updates },
    );

    return { updated: result.modifiedCount };
  }

  private async buildUpdates(
    dto: Omit<DeviceConfigDto, 'applyMode'> & { applyMode?: ConfigApplyMode },
  ): Promise<Record<string, unknown>> {
    const updates: Record<string, unknown> = {};

    this.applyOtaPolicyFields(dto, updates);

    const applyMode = dto.applyMode ?? ConfigApplyMode.Assign;

    if (dto.configProfileId) {
      const profileId = new Types.ObjectId(dto.configProfileId);
      updates.configProfileId = profileId;

      if (applyMode === ConfigApplyMode.Snapshot) {
        const profile = await this.configProfileModel.findById(dto.configProfileId);
        if (!profile) {
          throw new NotFoundException('Profil bulunamadı');
        }
        Object.assign(updates, this.profileToRuntime(profile));
        updates.configSource = ConfigSource.Snapshot;
      } else {
        updates.configSource = ConfigSource.Profile;
      }
    } else if (dto.configProfileId === null) {
      updates.configProfileId = null;
      updates.configSource = ConfigSource.Manual;
    }

    const hasManualRuntime = RUNTIME_CONFIG_KEYS.some(
      (key) => dto[key as RuntimeConfigKey] !== undefined,
    );
    if (hasManualRuntime && !dto.configProfileId) {
      updates.configSource = ConfigSource.Manual;
    }

    if (!dto.configProfileId || applyMode !== ConfigApplyMode.Assign) {
      for (const key of RUNTIME_CONFIG_KEYS) {
        const value = dto[key as RuntimeConfigKey];
        if (value !== undefined) {
          updates[key] = value;
        }
      }
    }

    return updates;
  }

  private applyOtaPolicyFields(
    dto: DeviceConfigDto,
    updates: Record<string, unknown>,
  ): void {
    if (dto.updatePolicy !== undefined) {
      updates.updatePolicy = dto.updatePolicy;
    } else if (dto.firmwareMode !== undefined) {
      updates.updatePolicy =
        dto.firmwareMode === 'ota' ? UpdatePolicy.Ota : UpdatePolicy.Manual;
    } else if (dto.otaEnabled !== undefined) {
      // Geriye donuk: true -> ota, false -> manual
      updates.updatePolicy = dto.otaEnabled ? UpdatePolicy.Ota : UpdatePolicy.Manual;
    }
    if (dto.updateChannel !== undefined) {
      updates.updateChannel = dto.updateChannel;
    }
  }

  private profileToRuntime(profile: ConfigProfileDocument) {
    return {
      protocol: profile.protocol,
      targetType: profile.targetType,
      targetEndpoint: profile.targetEndpoint,
      intervalSec: profile.intervalSec,
      lora: profile.lora,
      mqtt: profile.mqtt,
      payload: profile.payload,
      retry: profile.retry,
      timeoutSec: profile.timeoutSec,
    };
  }
}
