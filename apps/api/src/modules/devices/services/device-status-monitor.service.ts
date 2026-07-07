import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { SchedulerRegistry } from '@nestjs/schedule';
import { Model } from 'mongoose';
import { DeviceStatus } from '@repo/types';
import { Device, DeviceDocument } from '../device.schema';
import { WebhookDispatcherService } from '../../webhooks/services/webhook-dispatcher.service';

const OFFLINE_MONITOR_INTERVAL = 'device-offline-check';

/**
 * Cihaz check-in yapmayi (OTA poll / telemetri) birakinca sunucu tarafinda
 * kimse status'u 'offline'a cekmiyordu — dashboard hep 'online' gosteriyordu.
 * Periyodik olarak lastSeenAt suresi gecmis cihazlari offline'a ceker.
 *
 * NestJS SchedulerRegistry ile yonetilir (env ile ayarlanabilir aralik);
 * ScheduleModule uygulama kapanisinda interval'i otomatik temizler.
 */
@Injectable()
export class DeviceStatusMonitorService implements OnModuleInit {
  private readonly logger = new Logger(DeviceStatusMonitorService.name);

  constructor(
    @InjectModel(Device.name) private readonly deviceModel: Model<DeviceDocument>,
    private readonly config: ConfigService,
    private readonly webhookDispatcher: WebhookDispatcherService,
    private readonly schedulerRegistry: SchedulerRegistry,
  ) {}

  onModuleInit() {
    const intervalMs = Number(
      this.config.get<string>('DEVICE_OFFLINE_CHECK_INTERVAL_MS', '60000'),
    );
    const interval = setInterval(() => {
      this.markStaleDevicesOffline().catch((err) =>
        this.logger.error('Offline monitor hatasi', err),
      );
    }, intervalMs);
    this.schedulerRegistry.addInterval(OFFLINE_MONITOR_INTERVAL, interval);
  }

  private async markStaleDevicesOffline() {
    const graceMs = Number(this.config.get<string>('DEVICE_OFFLINE_GRACE_SEC', '120')) * 1000;
    const now = new Date();

    const staleDevices = await this.deviceModel.find({
      status: DeviceStatus.Online,
      lastSeenAt: { $ne: null },
      $expr: {
        $gt: [
          { $subtract: [now, '$lastSeenAt'] },
          { $max: [{ $multiply: [{ $ifNull: ['$intervalSec', 3600] }, 2000] }, graceMs] },
        ],
      },
    });

    for (const device of staleDevices) {
      device.status = DeviceStatus.Offline;
      await device.save();
      this.logger.log(`Cihaz ${device.deviceCode} offline'a cekildi`);

      if (device.assignedToPartnerId) {
        this.webhookDispatcher
          .dispatchToPartner(device.assignedToPartnerId, 'device.offline', {
            deviceCode: device.deviceCode,
            status: DeviceStatus.Offline,
            lastSeenAt: device.lastSeenAt,
          })
          .catch((err) =>
            this.logger.error(
              `Webhook gonderim hatasi (device.offline - ${device.deviceCode}):`,
              err,
            ),
          );
      }
    }
  }
}
