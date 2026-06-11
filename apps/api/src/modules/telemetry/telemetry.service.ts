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

  /**
   * Hayvanın atama pencereleri: her atama için {cihaz, [start, end]} aralığı.
   * Cihazın başka hayvanda olduğu dönemlerin verisi böylece dışarıda kalır,
   * hayvanın önceki cihazlardaki geçmişi ise dahil olur.
   * (findByAnimal sahiplik doğrulamasını da yapar.)
   */
  private async getAssignmentWindows(animalId: string, userId: string) {
    const assignments = await this.assignmentsService.findByAnimal(
      animalId,
      userId,
    );
    return assignments.map((assignment) => ({
      deviceId: assignment.deviceId,
      timestamp: {
        $gte: assignment.startDate,
        $lte: assignment.endDate ?? new Date(),
      },
    }));
  }

  async getLatest(animalId: string, userId: string) {
    const windows = await this.getAssignmentWindows(animalId, userId);
    if (!windows.length) return null;
    return this.telemetryModel.findOne({ $or: windows }).sort({ timestamp: -1 });
  }

  async getHistory(animalId: string, userId: string, from?: string, to?: string) {
    const windows = await this.getAssignmentWindows(animalId, userId);
    if (!windows.length) return [];

    const filter: Record<string, unknown> = { $or: windows };
    if (from || to) {
      const range: Record<string, Date> = {};
      if (from) range.$gte = new Date(from);
      if (to) range.$lte = new Date(to);
      // Üst seviye timestamp filtresi pencere aralıklarıyla AND'lenir
      filter.timestamp = range;
    }

    return this.telemetryModel.find(filter).sort({ timestamp: -1 }).limit(1000);
  }
}
