import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types, type ModifyResult } from 'mongoose';
import { Alarm, AlarmDocument } from '../schemas/alarm.schema';
import { AlarmType, AlarmStatus } from '../schemas/alarm.constants';
import { AlarmRulesService } from '../../alarm-rules/services/alarm-rules.service';
import { WebhookDispatcherService } from '../../webhooks/services/webhook-dispatcher.service';
import { Device, DeviceDocument } from '../../devices/device.schema';
import { Assignment, AssignmentDocument } from '../../assignments/assignment.schema';
import { TelemetryDocument } from '../../telemetry/telemetry.schema';
import {
  ALARM_HYSTERESIS_MARGIN,
  decideAlarmAction,
  isBreached,
  type AlarmDirection,
} from '../utils/alarm-decision.util';

/** Alarm degerlendirmesi icin gereken cihaz alanlari — ingest eden taraf cihazi zaten elinde tutar. */
export interface AlarmDeviceContext {
  _id: Types.ObjectId;
  deviceCode: string;
  farmId?: Types.ObjectId;
  assignedToPartnerId?: Types.ObjectId;
}

interface AlarmCheck {
  type: AlarmType;
  metric: string;
  value: number | undefined | null;
  threshold: number;
  direction: AlarmDirection;
}

/** Surec-ici durum haritalarinin ust siniri (asilirsa temizlenir — yalnizca debounce sayaci kaybolur). */
const STATE_MAP_MAX = 200_000;

function isDuplicateKeyError(err: unknown): boolean {
  return (
    typeof err === 'object' &&
    err !== null &&
    (err as { code?: number }).code === 11000
  );
}

@Injectable()
export class AlarmEvaluationService {
  private readonly logger = new Logger(AlarmEvaluationService.name);
  /** Alarm acmak icin gereken art arda ihlal sayisi (ALARM_TRIGGER_CONSECUTIVE, varsayilan 1). */
  private readonly requiredConsecutive: number;
  /** `${deviceId}:${type}` → art arda ihlal sayisi (surec-ici). */
  private readonly breachCounters = new Map<string, number>();
  /** deviceId → son degerlendirilen olcumun zamani (eski/gec gelen olcum durumu geri almasin). */
  private readonly lastEvaluatedAt = new Map<string, number>();
  /** deviceId → o cihazin siradaki degerlendirme zinciri (cihaz basina seri calisma). */
  private readonly deviceQueues = new Map<string, Promise<void>>();

  constructor(
    @InjectModel(Alarm.name) private readonly alarmModel: Model<AlarmDocument>,
    @InjectModel(Device.name) private readonly deviceModel: Model<DeviceDocument>,
    @InjectModel(Assignment.name) private readonly assignmentModel: Model<AssignmentDocument>,
    private readonly alarmRulesService: AlarmRulesService,
    private readonly webhookDispatcherService: WebhookDispatcherService,
    private readonly config: ConfigService,
  ) {
    const configured = Number(this.config.get<string>('ALARM_TRIGGER_CONSECUTIVE', '1'));
    this.requiredConsecutive =
      Number.isInteger(configured) && configured >= 1 ? configured : 1;
  }

  /**
   * Bir telemetri okumasi icin alarmlari degerlendirir.
   * `device` verilirse cihaz DB'den yeniden okunmaz (ingest yolu zaten elinde tutar).
   * Ayni cihazin degerlendirmeleri sirayla calisir; art arda gelen iki okuma ayni anda
   * "aktif alarm yok" gorup cift alarm acamaz (instance'lar arasi yaris icin ayrica
   * partial unique index + upsert kullanilir).
   */
  async evaluate(telemetry: TelemetryDocument, device?: AlarmDeviceContext): Promise<void> {
    const key = telemetry.deviceId.toString();
    const previous = this.deviceQueues.get(key) ?? Promise.resolve();
    const current = previous
      .catch(() => undefined)
      .then(() => this.evaluateNow(telemetry, device));
    const tail = current.catch(() => undefined);
    this.deviceQueues.set(key, tail);
    void tail.then(() => {
      // Zincirin sonuysa haritadan temizle (bellek sizmasin)
      if (this.deviceQueues.get(key) === tail) this.deviceQueues.delete(key);
    });
    return current;
  }

  private async evaluateNow(
    telemetry: TelemetryDocument,
    providedDevice?: AlarmDeviceContext,
  ): Promise<void> {
    const deviceId = telemetry.deviceId;
    const deviceKey = deviceId.toString();

    // Tamponlanmis/gec gelen eski olcum guncel alarm durumunu degistirmemeli
    const measuredAt = new Date(telemetry.timestamp).getTime();
    const lastAt = this.lastEvaluatedAt.get(deviceKey);
    if (lastAt !== undefined && measuredAt < lastAt) return;
    if (this.lastEvaluatedAt.size >= STATE_MAP_MAX) this.lastEvaluatedAt.clear();
    this.lastEvaluatedAt.set(deviceKey, measuredAt);

    const device: AlarmDeviceContext | null =
      providedDevice ??
      (await this.deviceModel
        .findById(deviceId)
        .select('deviceCode farmId assignedToPartnerId')
        .lean<AlarmDeviceContext>());
    if (!device) {
      this.logger.warn(`Alarm degerlendirmesi icin cihaz bulunamadi: ${deviceKey}`);
      return;
    }

    // Efektif alarm kuralını/eşiklerini al (kısa ömürlü önbellekli)
    const thresholds = await this.alarmRulesService.getEffectiveThresholds(
      device._id,
      device.farmId,
      device.assignedToPartnerId,
    );

    if (!thresholds.enabled) {
      this.logger.debug(`Cihaz ${device.deviceCode} icin alarm kurallari devre disi.`);
      return;
    }

    const { metrics } = telemetry;
    if (!metrics) return;

    // Kontrol edilecek alarm senaryoları
    const checks: AlarmCheck[] = [
      {
        type: AlarmType.HighTemperature,
        metric: 'bodyTemperature',
        value: metrics.bodyTemperature,
        threshold: thresholds.bodyTemperatureMax,
        direction: 'above',
      },
      {
        type: AlarmType.LowTemperature,
        metric: 'bodyTemperature',
        value: metrics.bodyTemperature,
        threshold: thresholds.bodyTemperatureMin,
        direction: 'below',
      },
      {
        type: AlarmType.HighHeartRate,
        metric: 'heartRate',
        value: metrics.heartRate,
        threshold: thresholds.heartRateMax,
        direction: 'above',
      },
      {
        type: AlarmType.LowHeartRate,
        metric: 'heartRate',
        value: metrics.heartRate,
        threshold: thresholds.heartRateMin,
        direction: 'below',
      },
      {
        type: AlarmType.LowBattery,
        metric: 'batteryLevel',
        value: metrics.batteryLevel,
        threshold: thresholds.batteryMin,
        direction: 'below',
      },
      {
        type: AlarmType.CoverOpen,
        metric: 'coverOpen',
        value:
          metrics.coverOpen === undefined || metrics.coverOpen === null
            ? undefined
            : metrics.coverOpen
              ? 1
              : 0,
        threshold: thresholds.coverOpenAlert ? 1 : 0,
        direction: 'flag',
      },
    ];

    // Cihazin tum aktif alarmlari tek sorguda (onceden kontrol basina bir sorgu yapiliyordu)
    const activeAlarms = await this.alarmModel
      .find({ deviceId: device._id, status: AlarmStatus.Active })
      .select('type')
      .lean();
    const activeByType = new Map<string, Types.ObjectId>(
      activeAlarms.map((alarm) => [alarm.type, alarm._id]),
    );

    // Hayvan atamasi yalnizca yeni alarm acilirken gerekir — tembel ve tek sefer okunur
    let animalIdPromise: Promise<Types.ObjectId | undefined> | undefined;
    const resolveAnimalId = () =>
      (animalIdPromise ??= this.assignmentModel
        .findOne({ deviceId: device._id, endDate: null })
        .select('animalId')
        .lean()
        .then((assignment) => assignment?.animalId));

    for (const check of checks) {
      if (check.value === undefined || check.value === null) continue;
      const value = check.value;

      const counterKey = `${deviceKey}:${check.type}`;
      const breached = isBreached(value, check.threshold, check.direction);
      const consecutive = breached ? (this.breachCounters.get(counterKey) ?? 0) + 1 : 0;
      if (breached) {
        if (this.breachCounters.size >= STATE_MAP_MAX) this.breachCounters.clear();
        this.breachCounters.set(counterKey, consecutive);
      } else {
        this.breachCounters.delete(counterKey);
      }

      const activeAlarmId = activeByType.get(check.type);
      const action = decideAlarmAction({
        value,
        threshold: check.threshold,
        direction: check.direction,
        margin: ALARM_HYSTERESIS_MARGIN[check.metric] ?? 0,
        hasActiveAlarm: activeAlarmId !== undefined,
        consecutiveBreaches: consecutive,
        requiredConsecutive: this.requiredConsecutive,
      });

      if (action === 'open') {
        await this.openAlarm(device, await resolveAnimalId(), check, value);
      } else if (action === 'resolve' && activeAlarmId) {
        await this.resolveAlarm(device, activeAlarmId, check, value);
      }
    }
  }

  /**
   * Alarm ac — atomik upsert. {deviceId, type} uzerindeki partial unique index (status=active)
   * sayesinde es zamanli iki degerlendirme (veya iki instance) tek aktif alarm uretir;
   * webhook yalnizca kaydi gercekten olusturan taraf icin atilir.
   */
  private async openAlarm(
    device: AlarmDeviceContext,
    animalId: Types.ObjectId | undefined,
    check: AlarmCheck,
    value: number,
  ): Promise<void> {
    let result: ModifyResult<AlarmDocument>;
    try {
      result = await this.alarmModel.findOneAndUpdate(
        { deviceId: device._id, type: check.type, status: AlarmStatus.Active },
        {
          $setOnInsert: {
            farmId: device.farmId,
            partnerId: device.assignedToPartnerId,
            animalId,
            metric: check.metric,
            value,
            threshold: check.threshold,
          },
        },
        { upsert: true, returnDocument: 'after', includeResultMetadata: true },
      );
    } catch (err) {
      // Yaris: baska bir instance ayni anda acti
      if (isDuplicateKeyError(err)) return;
      throw err;
    }

    const alarm = result.value;
    if (!alarm || result.lastErrorObject?.updatedExisting) return;

    this.logger.log(`Yeni alarm tetiklendi: Cihaz ${device.deviceCode}, Tip ${check.type}`);
    await this.notify(device, 'alarm.created', {
      alarmId: alarm._id,
      deviceCode: device.deviceCode,
      type: check.type,
      metric: check.metric,
      value,
      threshold: check.threshold,
      createdAt: alarm.createdAt,
    });
  }

  /** Alarmi coz — kosullu guncelleme; baska bir taraf once cozduyse webhook atilmaz. */
  private async resolveAlarm(
    device: AlarmDeviceContext,
    alarmId: Types.ObjectId,
    check: AlarmCheck,
    value: number,
  ): Promise<void> {
    const resolvedAt = new Date();
    const resolved = await this.alarmModel.findOneAndUpdate(
      { _id: alarmId, status: AlarmStatus.Active },
      { $set: { status: AlarmStatus.Resolved, resolvedAt } },
      { returnDocument: 'after' },
    );
    if (!resolved) return;

    this.logger.log(`Alarm cozuldu: Cihaz ${device.deviceCode}, Tip ${check.type}`);
    await this.notify(device, 'alarm.resolved', {
      alarmId: resolved._id,
      deviceCode: device.deviceCode,
      type: check.type,
      metric: check.metric,
      value,
      threshold: check.threshold,
      resolvedAt,
    });
  }

  private async notify(
    device: AlarmDeviceContext,
    event: 'alarm.created' | 'alarm.resolved',
    payload: Record<string, unknown>,
  ): Promise<void> {
    if (!device.assignedToPartnerId) return;
    try {
      await this.webhookDispatcherService.dispatchToPartner(
        device.assignedToPartnerId,
        event,
        payload,
      );
    } catch (err) {
      this.logger.error(
        `Webhook gonderim hatasi (${event}): ${device.deviceCode}`,
        err instanceof Error ? err.stack : String(err),
      );
    }
  }
}
