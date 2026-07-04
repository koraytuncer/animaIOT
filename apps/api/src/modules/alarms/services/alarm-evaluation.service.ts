import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Alarm, AlarmDocument } from '../schemas/alarm.schema';
import { AlarmType, AlarmStatus } from '../schemas/alarm.constants';
import { AlarmRulesService } from '../../alarm-rules/services/alarm-rules.service';
import { WebhookDispatcherService } from '../../webhooks/services/webhook-dispatcher.service';
import { Device, DeviceDocument } from '../../devices/device.schema';
import { Assignment, AssignmentDocument } from '../../assignments/assignment.schema';
import { TelemetryDocument } from '../../telemetry/telemetry.schema';

@Injectable()
export class AlarmEvaluationService {
  private readonly logger = new Logger(AlarmEvaluationService.name);

  constructor(
    @InjectModel(Alarm.name) private readonly alarmModel: Model<AlarmDocument>,
    @InjectModel(Device.name) private readonly deviceModel: Model<DeviceDocument>,
    @InjectModel(Assignment.name) private readonly assignmentModel: Model<AssignmentDocument>,
    private readonly alarmRulesService: AlarmRulesService,
    private readonly webhookDispatcherService: WebhookDispatcherService,
  ) {}

  async evaluate(telemetry: TelemetryDocument): Promise<void> {
    const deviceId = telemetry.deviceId;
    const device = await this.deviceModel.findById(deviceId);
    if (!device) {
      this.logger.warn(`Alarm degerlendirmesi icin cihaz bulunamadi: ${deviceId.toString()}`);
      return;
    }

    // Aktif hayvan atamasını bul
    const activeAssignment = await this.assignmentModel.findOne({
      deviceId,
      endDate: null,
    });
    const animalId = activeAssignment?.animalId;

    // Efektif alarm kuralını/eşiklerini al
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
    const checks = [
      {
        type: AlarmType.HighTemperature,
        metric: 'bodyTemperature',
        value: metrics.bodyTemperature,
        threshold: thresholds.bodyTemperatureMax,
        condition: metrics.bodyTemperature > thresholds.bodyTemperatureMax,
      },
      {
        type: AlarmType.LowTemperature,
        metric: 'bodyTemperature',
        value: metrics.bodyTemperature,
        threshold: thresholds.bodyTemperatureMin,
        condition: metrics.bodyTemperature < thresholds.bodyTemperatureMin,
      },
      {
        type: AlarmType.HighHeartRate,
        metric: 'heartRate',
        value: metrics.heartRate,
        threshold: thresholds.heartRateMax,
        condition: metrics.heartRate > thresholds.heartRateMax,
      },
      {
        type: AlarmType.LowHeartRate,
        metric: 'heartRate',
        value: metrics.heartRate,
        threshold: thresholds.heartRateMin,
        condition: metrics.heartRate < thresholds.heartRateMin,
      },
      {
        type: AlarmType.LowBattery,
        metric: 'batteryLevel',
        value: metrics.batteryLevel,
        threshold: thresholds.batteryMin,
        condition: metrics.batteryLevel < thresholds.batteryMin,
      },
      {
        type: AlarmType.CoverOpen,
        metric: 'coverOpen',
        value: metrics.coverOpen ? 1 : 0,
        threshold: thresholds.coverOpenAlert ? 1 : 0,
        condition: metrics.coverOpen && thresholds.coverOpenAlert,
      },
    ];

    for (const check of checks) {
      if (check.value === undefined || check.value === null) continue;

      await this.evaluateCheck({
        device,
        animalId,
        type: check.type,
        metric: check.metric,
        value: check.value,
        threshold: check.threshold,
        condition: check.condition,
      });
    }
  }

  private async evaluateCheck(options: {
    device: DeviceDocument;
    animalId?: Types.ObjectId;
    type: AlarmType;
    metric: string;
    value: number;
    threshold: number;
    condition: boolean;
  }): Promise<void> {
    const { device, animalId, type, metric, value, threshold, condition } = options;

    const activeAlarm = await this.alarmModel.findOne({
      deviceId: device._id,
      type,
      status: AlarmStatus.Active,
    });

    if (condition) {
      if (!activeAlarm) {
        // Yeni alarm oluştur (dedup)
        const alarm = (await this.alarmModel.create({
          deviceId: device._id,
          farmId: device.farmId,
          partnerId: device.assignedToPartnerId,
          animalId,
          type,
          metric,
          value,
          threshold,
          status: AlarmStatus.Active,
        })) as AlarmDocument;

        this.logger.log(`Yeni alarm tetiklendi: Cihaz ${device.deviceCode}, Tip ${type}`);

        if (device.assignedToPartnerId) {
          try {
            await this.webhookDispatcherService.dispatchToPartner(
              device.assignedToPartnerId,
              'alarm.created',
              {
                alarmId: alarm._id,
                deviceCode: device.deviceCode,
                type,
                metric,
                value,
                threshold,
                createdAt: alarm.createdAt,
              },
            );
          } catch (err) {
            this.logger.error(
              `Webhook gonderim hatasi (alarm.created): ${device.deviceCode}`,
              err,
            );
          }
        }
      }
    } else {
      if (activeAlarm) {
        // Alarmı çöz
        activeAlarm.status = AlarmStatus.Resolved;
        activeAlarm.resolvedAt = new Date();
        await activeAlarm.save();

        this.logger.log(`Alarm cozuldu: Cihaz ${device.deviceCode}, Tip ${type}`);

        if (device.assignedToPartnerId) {
          try {
            await this.webhookDispatcherService.dispatchToPartner(
              device.assignedToPartnerId,
              'alarm.resolved',
              {
                alarmId: activeAlarm._id,
                deviceCode: device.deviceCode,
                type,
                metric,
                value,
                threshold,
                resolvedAt: activeAlarm.resolvedAt,
              },
            );
          } catch (err) {
            this.logger.error(
              `Webhook gonderim hatasi (alarm.resolved): ${device.deviceCode}`,
              err,
            );
          }
        }
      }
    }
  }
}
