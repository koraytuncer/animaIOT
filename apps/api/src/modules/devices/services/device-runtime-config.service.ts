import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { ConfigSource } from '@repo/types';
import { createHash } from 'crypto';
import { Model } from 'mongoose';
import {
  ConfigProfile,
  ConfigProfileDocument,
} from '../../config-profiles/schemas/config-profile.schema';
import { DeviceDocument } from '../device.schema';
import type {
  EffectiveDeviceConfig,
  EffectiveOtaPolicy,
} from '../types/device-config.types';
import { profileToRuntime } from '../utils/runtime-config.util';

export type {
  EffectiveDeviceConfig,
  EffectiveOtaPolicy,
} from '../types/device-config.types';

/**
 * Cihazin efektif calisma konfigurasyonunu ve OTA politikasini cozer.
 * configSource==='profile' ise bagli ConfigProfile degerleri cihazinkini gecersiz kilar
 * (OTA check ve bootstrap/device-gateway ayni kurali kullanir — tek kaynak burasi).
 */
@Injectable()
export class DeviceRuntimeConfigService {
  constructor(
    @InjectModel(ConfigProfile.name)
    private readonly configProfileModel: Model<ConfigProfileDocument>,
  ) {}

  async getEffectiveOtaPolicy(
    device: DeviceDocument,
  ): Promise<EffectiveOtaPolicy> {
    let updatePolicy = device.updatePolicy;
    let updateChannel = device.updateChannel;

    if (
      device.configSource === ConfigSource.Profile &&
      device.configProfileId
    ) {
      const profile = await this.configProfileModel.findById(
        device.configProfileId,
      );
      if (profile) {
        updatePolicy = profile.updatePolicy ?? updatePolicy;
        updateChannel = profile.updateChannel ?? updateChannel;
      }
    }

    return { updatePolicy, updateChannel };
  }

  async getEffectiveConfig(
    device: DeviceDocument,
  ): Promise<EffectiveDeviceConfig> {
    const { updatePolicy, updateChannel } =
      await this.getEffectiveOtaPolicy(device);

    let runtime: Record<string, unknown> = {
      protocol: device.protocol,
      targetType: device.targetType,
      targetEndpoint: device.targetEndpoint,
      intervalSec: device.intervalSec,
      lora: device.lora,
      mqtt: device.mqtt,
      payload: device.payload,
      retry: device.retry,
      timeoutSec: device.timeoutSec,
    };

    if (
      device.configSource === ConfigSource.Profile &&
      device.configProfileId
    ) {
      const profile = await this.configProfileModel.findById(
        device.configProfileId,
      );
      if (profile) {
        runtime = profileToRuntime(profile);
      }
    }

    const config = {
      deviceCode: device.deviceCode,
      ...runtime,
      updatePolicy,
      updateChannel,
    };

    return { ...config, configHash: this.hashConfig(config) };
  }

  /**
   * Ilk 16 hex karakter — kriptografik degil, sadece cihazin "config degisti mi"
   * sorusunu ucuza cevaplemesi icin. Anahtar sirasi bu fonksiyondaki sabit
   * insertion order'a bagli oldugundan deterministiktir.
   */
  private hashConfig(config: Record<string, unknown>): string {
    return createHash('sha256')
      .update(JSON.stringify(config))
      .digest('hex')
      .slice(0, 16);
  }
}
