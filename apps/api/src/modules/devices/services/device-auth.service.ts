import { Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Device, DeviceDocument } from '../device.schema';
import { isDeviceSecretValid } from '../utils/device-secret.util';
import { MESSAGES } from '../../../common/messages';
import { WebhookDispatcherService } from '../../webhooks/services/webhook-dispatcher.service';
import type { ReportedDeviceState } from '../types/device-auth.types';

export type { ReportedDeviceState } from '../types/device-auth.types';

/** Cihaz-tarafi (device-secret ile) kimlik dogrulamasi — OTA, device-gateway ortak kullanir. */
@Injectable()
export class DeviceAuthService {
  private readonly logger = new Logger(DeviceAuthService.name);

  constructor(
    @InjectModel(Device.name) private deviceModel: Model<DeviceDocument>,
    private readonly webhookDispatcher: WebhookDispatcherService,
  ) {}

  /** Basarisizlikta 401 firlatir — bootstrap/telemetri gibi acik hata bekleyen uc noktalar icin. */
  async authenticate(deviceCode: string, deviceSecret: string): Promise<DeviceDocument> {
    const device = await this.tryAuthenticate(deviceCode, deviceSecret);
    if (!device) {
      throw new UnauthorizedException(MESSAGES.devices.error.invalidCredentials);
    }
    return device;
  }

  /** Sessiz basarisizlik (null) — OTA check gibi cihaz varligini sizdirmamasi gereken uc noktalar icin. */
  async tryAuthenticate(deviceCode: string, deviceSecret: string): Promise<DeviceDocument | null> {
    // deviceSecret semada select:false — yalnizca burada acikca istenir
    const device = await this.deviceModel.findOne({ deviceCode }).select('+deviceSecret');
    if (!device || !isDeviceSecretValid(device.deviceSecret, deviceSecret)) {
      return null;
    }
    return device;
  }

  /** Cihazin bildirdigi firmware/hardware/heartbeat bilgisini senkronlar (OTA check + bootstrap ortak kullanir). */
  async syncReportedState(device: DeviceDocument, reported: ReportedDeviceState): Promise<DeviceDocument> {
    const wasOffline = device.status !== 'online';
    const updates: Record<string, unknown> = { lastSeenAt: new Date(), status: 'online' };
    if (reported.hardwareType) updates.hardwareType = reported.hardwareType;
    if (reported.bootloaderVersion) updates.bootloaderVersion = reported.bootloaderVersion;
    if (reported.firmwareVersion) updates.currentFirmwareVersion = reported.firmwareVersion;

    await this.deviceModel.updateOne({ _id: device._id }, { $set: updates });
    Object.assign(device, updates);

    if (wasOffline && device.assignedToPartnerId) {
      this.webhookDispatcher
        .dispatchToPartner(device.assignedToPartnerId, 'device.online', {
          deviceCode: device.deviceCode,
          status: 'online',
          lastSeenAt: device.lastSeenAt,
        })
        .catch((err) =>
          this.logger.error(
            `Webhook gonderim hatasi (device.online - ${device.deviceCode})`,
            err instanceof Error ? err.stack : String(err),
          ),
        );
    }

    return device;
  }
}
