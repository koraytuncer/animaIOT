import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Telemetry, TelemetryDocument } from './telemetry.schema';
import { AssignmentsService } from '../assignments/assignments.service';

export interface RawTelemetryPayload {
  batteryLevel: number;
  animalActivity: number;
  bodyTemperature: number;
  heartRate: number;
  bloodOxygenLevel: number;
  ruminationActivity: number;
  coverOpen: boolean;
  deviceCode: string;
  deviceIp: string;
  wifiVersion: string;
  ssid: string;
  timestamp: string;
}

@Injectable()
export class TelemetryService {
  constructor(
    @InjectModel(Telemetry.name)
    private telemetryModel: Model<TelemetryDocument>,
    private assignmentsService: AssignmentsService,
  ) {}

  async saveFromMqtt(deviceId: Types.ObjectId, payload: RawTelemetryPayload) {
    return this.telemetryModel.create({
      deviceId,
      timestamp: new Date(payload.timestamp),
      metrics: {
        batteryLevel: payload.batteryLevel,
        animalActivity: payload.animalActivity,
        bodyTemperature: payload.bodyTemperature,
        heartRate: payload.heartRate,
        bloodOxygenLevel: payload.bloodOxygenLevel,
        ruminationActivity: payload.ruminationActivity,
        coverOpen: payload.coverOpen,
      },
      deviceInfo: {
        ip: payload.deviceIp,
        wifiVersion: payload.wifiVersion,
        ssid: payload.ssid,
      },
    });
  }

  async getLatest(animalId: string) {
    const deviceId =
      await this.assignmentsService.getActiveDeviceForAnimal(animalId);
    if (!deviceId) return null;

    return this.telemetryModel.findOne({ deviceId }).sort({ timestamp: -1 });
  }

  async getHistory(animalId: string, from?: string, to?: string) {
    const deviceId =
      await this.assignmentsService.getActiveDeviceForAnimal(animalId);
    if (!deviceId) return [];

    const filter: Record<string, unknown> = { deviceId };
    if (from || to) {
      filter.timestamp = {};
      if (from)
        (filter.timestamp as Record<string, unknown>).$gte = new Date(from);
      if (to) (filter.timestamp as Record<string, unknown>).$lte = new Date(to);
    }

    return this.telemetryModel.find(filter).sort({ timestamp: -1 }).limit(1000);
  }
}
