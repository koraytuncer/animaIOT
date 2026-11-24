import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { SchedulerRegistry } from '@nestjs/schedule';
import { Model, Types } from 'mongoose';
import { ConfigSource, DeviceStatus } from '@repo/types';
import { Device, DeviceDocument } from '../device.schema';
import {
  ConfigProfile,
  ConfigProfileDocument,
} from '../../config-profiles/schemas/config-profile.schema';
import { WebhookDispatcherService } from '../../webhooks/services/webhook-dispatcher.service';

const OFFLINE_MONITOR_INTERVAL = 'device-offline-check';
const DEFAULT_INTERVAL_SEC = 3600;
/** Profil araliklari bu sure boyunca surec-ici onbellekte tutulur. */
const PROFILE_CACHE_TTL_MS = 60_000;

interface MonitorCandidate {
  _id: Types.ObjectId;
  deviceCode: string;
  lastSeenAt: Date;
  intervalSec?: number;
  configSource?: string;
  configProfileId?: Types.ObjectId;
  assignedToPartnerId?: Types.ObjectId;
}

/**
 * Cihazin "offline" sayilacagi sure: raporlama araliginin 2 kati, en az `graceMs`.
 * Saf fonksiyon — test edilebilirlik icin disari acik.
 */
export function offlineThresholdMs(intervalSec: number | undefined, graceMs: number): number {
  const interval =
    typeof intervalSec === 'number' && intervalSec > 0 ? intervalSec : DEFAULT_INTERVAL_SEC;
  return Math.max(interval * 2000, graceMs);
}

/**
 * Cihaz check-in yapmayi (OTA poll / telemetri) birakinca sunucu tarafinda
 * kimse status'u 'offline'a cekmiyordu — dashboard hep 'online' gosteriyordu.
 * Periyodik olarak lastSeenAt suresi gecmis cihazlari offline'a ceker.
 *
 * - Sorgu {status, lastSeenAt} index'ini kullanir ($expr ile tam tarama yapmaz), yalnizca
 *   gereken alanlar okunur ve imlecle (cursor) akitilir.
 * - Aralik kaynagi profil-duyarlidir: configSource='profile' cihazda efektif aralik profilden
 *   gelir (aksi halde 6 saatlik profildeki cihaz her dongude offline/online salinir).
 * - Durum gecisi atomiktir (`status: online` + ayni lastSeenAt kosullu guncelleme): birden
 *   fazla instance ayni cihazi offline'a cekemez → device.offline webhook'u tek atilir.
 * - Onceki tur bitmeden yenisi baslamaz (re-entrancy guard).
 *
 * NestJS SchedulerRegistry ile yonetilir (env ile ayarlanabilir aralik);
 * ScheduleModule uygulama kapanisinda interval'i otomatik temizler.
 */
@Injectable()
export class DeviceStatusMonitorService implements OnModuleInit {
  private readonly logger = new Logger(DeviceStatusMonitorService.name);
  private running = false;
  private readonly profileIntervals = new Map<
    string,
    { intervalSec: number | undefined; expiresAt: number }
  >();

  constructor(
    @InjectModel(Device.name) private readonly deviceModel: Model<DeviceDocument>,
    @InjectModel(ConfigProfile.name)
    private readonly configProfileModel: Model<ConfigProfileDocument>,
    private readonly config: ConfigService,
    private readonly webhookDispatcher: WebhookDispatcherService,
    private readonly schedulerRegistry: SchedulerRegistry,
  ) {}

  onModuleInit() {
    const configured = Number(
      this.config.get<string>('DEVICE_OFFLINE_CHECK_INTERVAL_MS', '60000'),
    );
    const intervalMs = Number.isFinite(configured) && configured >= 1000 ? configured : 60_000;
    const interval = setInterval(() => {
      void this.runOnce();
    }, intervalMs);
    this.schedulerRegistry.addInterval(OFFLINE_MONITOR_INTERVAL, interval);
  }

  /** Tek tur — onceki tur surerken cagrilirsa atlanir. */
  async runOnce(): Promise<number> {
    if (this.running) return 0;
    this.running = true;
    try {
      return await this.markStaleDevicesOffline();
    } catch (err) {
      this.logger.error(
        'Offline monitor hatasi',
        err instanceof Error ? err.stack : String(err),
      );
      return 0;
    } finally {
      this.running = false;
    }
  }

  private async markStaleDevicesOffline(): Promise<number> {
    const configuredGrace = Number(this.config.get<string>('DEVICE_OFFLINE_GRACE_SEC', '120'));
    const graceMs = (Number.isFinite(configuredGrace) && configuredGrace > 0 ? configuredGrace : 120) * 1000;
    const now = Date.now();

    // En kisa olasi esik graceMs oldugundan, bundan yeni gorulen cihazlar aday olamaz.
    const cursor = this.deviceModel
      .find({
        status: DeviceStatus.Online,
        lastSeenAt: { $lt: new Date(now - graceMs) },
      })
      .select('deviceCode lastSeenAt intervalSec configSource configProfileId assignedToPartnerId')
      .lean<MonitorCandidate[]>()
      .cursor();

    let marked = 0;
    for await (const candidate of cursor as AsyncIterable<MonitorCandidate>) {
      const intervalSec = await this.effectiveIntervalSec(candidate);
      const lastSeen = new Date(candidate.lastSeenAt).getTime();
      if (now - lastSeen <= offlineThresholdMs(intervalSec, graceMs)) continue;

      // Atomik gecis: cihaz bu arada check-in yaptiysa (lastSeenAt degisti) veya baska
      // bir instance once davrandiysa guncelleme eslesmez.
      const updated = await this.deviceModel.findOneAndUpdate(
        {
          _id: candidate._id,
          status: DeviceStatus.Online,
          lastSeenAt: candidate.lastSeenAt,
        },
        { $set: { status: DeviceStatus.Offline } },
      );
      if (!updated) continue;

      marked++;
      this.logger.log(`Cihaz ${candidate.deviceCode} offline'a cekildi`);

      if (candidate.assignedToPartnerId) {
        this.webhookDispatcher
          .dispatchToPartner(candidate.assignedToPartnerId, 'device.offline', {
            deviceCode: candidate.deviceCode,
            status: DeviceStatus.Offline,
            lastSeenAt: candidate.lastSeenAt,
          })
          .catch((err) =>
            this.logger.error(
              `Webhook gonderim hatasi (device.offline - ${candidate.deviceCode}):`,
              err instanceof Error ? err.stack : String(err),
            ),
          );
      }
    }
    return marked;
  }

  /** Efektif raporlama araligi: profil kaynakli cihazda profilin araligi, degilse cihazinki. */
  private async effectiveIntervalSec(device: MonitorCandidate): Promise<number | undefined> {
    if (device.configSource !== ConfigSource.Profile || !device.configProfileId) {
      return device.intervalSec;
    }

    const key = device.configProfileId.toString();
    const now = Date.now();
    const cached = this.profileIntervals.get(key);
    if (cached && cached.expiresAt > now) {
      return cached.intervalSec ?? device.intervalSec;
    }

    const profile = await this.configProfileModel
      .findById(device.configProfileId)
      .select('intervalSec')
      .lean<{ intervalSec?: number }>();
    this.profileIntervals.set(key, {
      intervalSec: profile?.intervalSec,
      expiresAt: now + PROFILE_CACHE_TTL_MS,
    });
    return profile?.intervalSec ?? device.intervalSec;
  }
}
