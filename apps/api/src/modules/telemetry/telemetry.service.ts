import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { filter, from, map, merge, type Observable } from 'rxjs';
import type { MessageEvent } from '@nestjs/common';
import { Telemetry, TelemetryDocument } from './telemetry.schema';
import { AssignmentsService } from '../assignments/assignments.service';
import { RawTelemetryDto } from './dto/raw-telemetry.dto';
import { AlarmEvaluationService } from '../alarms/services/alarm-evaluation.service';
import { TelemetryEventsService } from './telemetry-events.service';

export type RawTelemetryPayload = RawTelemetryDto;

@Injectable()
export class TelemetryService {
  private readonly logger = new Logger(TelemetryService.name);

  constructor(
    @InjectModel(Telemetry.name)
    private telemetryModel: Model<TelemetryDocument>,
    private assignmentsService: AssignmentsService,
    private alarmEvaluationService: AlarmEvaluationService,
    private telemetryEvents: TelemetryEventsService,
  ) {}

  /** MQTT + HTTP ingest ortak giris noktasi — transport'tan bagimsiz kalici kayit. */
  async save(deviceId: Types.ObjectId, payload: RawTelemetryPayload) {
    const telemetry = await this.telemetryModel.create({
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
        signalStrength: payload.signalStrength,
      },
      deviceInfo: {
        ip: payload.deviceIp,
        wifiVersion: payload.wifiVersion,
        ssid: payload.ssid,
      },
    });

    // Alarm değerlendirmesini asenkron çalıştır (bloklamasın)
    this.alarmEvaluationService.evaluate(telemetry).catch((err) => {
      this.logger.error(
        'Alarm evaluation error',
        err instanceof Error ? err.stack : String(err),
      );
    });

    // Canlı SSE aboneleri için yayınla (cihaza göre filtrelenir).
    this.telemetryEvents.publish({ deviceId: deviceId.toString(), doc: telemetry });

    return telemetry;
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

  /** Partner cihaz detayi icin — hayvan atamasindan bagimsiz, dogrudan cihazin son okumasi. */
  async getLatestByDevice(deviceId: Types.ObjectId) {
    return this.telemetryModel.findOne({ deviceId }).sort({ timestamp: -1 });
  }

  /** Partner cihaz detayi icin — son `hours` saatlik cihaz gecmisi. */
  async getHistoryByDevice(deviceId: Types.ObjectId, hours = 24) {
    const from = new Date(Date.now() - hours * 3600_000);
    return this.telemetryModel
      .find({ deviceId, timestamp: { $gte: from } })
      .sort({ timestamp: -1 })
      .limit(1000);
  }

  /** Partner / cihaz detay SSE — hayvan atamasından bağımsız, doğrudan deviceId üzerinden. */
  streamByDevice(
    deviceId: Types.ObjectId,
    mapPayload: (doc: TelemetryDocument) => Record<string, unknown>,
  ): Observable<MessageEvent> {
    const deviceKey = deviceId.toString();

    const initial$ = from(
      this.telemetryModel.findOne({ deviceId }).sort({ timestamp: -1 }).exec(),
    ).pipe(
      filter((doc): doc is NonNullable<typeof doc> => doc !== null),
      map((doc): MessageEvent => ({ data: mapPayload(doc) })),
    );

    const live$ = this.telemetryEvents.observe().pipe(
      filter((event) => event.deviceId === deviceKey),
      map((event): MessageEvent => ({ data: mapPayload(event.doc) })),
    );

    return merge(initial$, live$);
  }
}
