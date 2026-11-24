import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { filter, from, map, merge, type Observable } from 'rxjs';
import type { MessageEvent } from '@nestjs/common';
import { Telemetry, TelemetryDocument } from './telemetry.schema';
import { AssignmentsService } from '../assignments/assignments.service';
import { RawTelemetryDto } from './dto/raw-telemetry.dto';
import {
  AlarmEvaluationService,
  type AlarmDeviceContext,
} from '../alarms/services/alarm-evaluation.service';
import { TelemetryEventsService } from './telemetry-events.service';
import { TELEMETRY_HISTORY_MAX_POINTS } from './telemetry.constants';
import { parseTelemetryRange } from './utils/telemetry-range.util';
import { withSseLifecycle } from './utils/sse-lifecycle.util';

export type RawTelemetryPayload = RawTelemetryDto;

/** Ingest eden cihaz — alarm degerlendirmesinin cihazi yeniden okumasina gerek kalmaz. */
export type TelemetryIngestDevice = AlarmDeviceContext;

/** Downsample edilmis gecmis noktasi (ham dokumanla ayni alan adlari). */
export interface TelemetryHistoryPoint {
  deviceId: Types.ObjectId;
  timestamp: Date;
  metrics: {
    batteryLevel?: number;
    animalActivity?: number;
    bodyTemperature?: number;
    heartRate?: number;
    bloodOxygenLevel?: number;
    ruminationActivity?: number;
    coverOpen?: boolean;
    signalStrength?: number;
  };
}

/** Ayni (cihaz, zaman damgasi) tekrarini DB'ye gitmeden yakalamak icin tutulan anahtar sayisi. */
const DEDUP_CACHE_MAX = 50_000;

@Injectable()
export class TelemetryService {
  private readonly logger = new Logger(TelemetryService.name);
  /** Son kaydedilen (deviceId:timestamp) anahtarlari — ekleme sirasina gore (en eski basta). */
  private readonly recentKeys = new Set<string>();

  constructor(
    @InjectModel(Telemetry.name)
    private telemetryModel: Model<TelemetryDocument>,
    private assignmentsService: AssignmentsService,
    private alarmEvaluationService: AlarmEvaluationService,
    private telemetryEvents: TelemetryEventsService,
  ) {}

  /**
   * MQTT + HTTP ingest ortak giris noktasi — transport'tan bagimsiz kalici kayit.
   *
   * Idempotent: ayni cihazdan ayni zaman damgasiyla gelen okuma (HTTP retry, MQTT QoS 1
   * yeniden teslim, birden fazla instance) ikinci kez yazilmaz; alarm/SSE de tetiklenmez.
   * Time Series koleksiyonu unique index desteklemedigi icin kontrol uygulama tarafindadir:
   * once surec-ici onbellek, sonra {deviceId, timestamp} index'i uzerinden tek okuma.
   *
   * @returns kaydedilen dokuman; tekrar ise `null`.
   */
  async save(
    device: TelemetryIngestDevice,
    payload: RawTelemetryPayload,
  ): Promise<TelemetryDocument | null> {
    const deviceId = device._id;
    const timestamp = new Date(payload.timestamp);
    const dedupKey = `${deviceId.toString()}:${timestamp.getTime()}`;

    if (this.recentKeys.has(dedupKey)) return null;
    const duplicate = await this.telemetryModel.exists({ deviceId, timestamp });
    if (duplicate) {
      this.rememberKey(dedupKey);
      return null;
    }
    this.rememberKey(dedupKey);

    let telemetry: TelemetryDocument;
    try {
      telemetry = await this.telemetryModel.create({
        deviceId,
        timestamp,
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
    } catch (err) {
      // Yazilamadi — cihaz tekrar gonderdiginde kabul edilebilsin
      this.recentKeys.delete(dedupKey);
      throw err;
    }

    // Alarm değerlendirmesini asenkron çalıştır (bloklamasın)
    this.alarmEvaluationService.evaluate(telemetry, device).catch((err) => {
      this.logger.error(
        'Alarm evaluation error',
        err instanceof Error ? err.stack : String(err),
      );
    });

    // Canlı SSE aboneleri için yayınla (cihaza göre filtrelenir).
    this.telemetryEvents.publish({ deviceId: deviceId.toString(), doc: telemetry });

    return telemetry;
  }

  private rememberKey(key: string): void {
    this.recentKeys.add(key);
    if (this.recentKeys.size > DEDUP_CACHE_MAX) {
      // Set ekleme sirasini korur — ilk eleman en eskisidir
      const oldest = this.recentKeys.values().next();
      if (!oldest.done) this.recentKeys.delete(oldest.value);
    }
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

  /**
   * Hayvan geçmişi — doğrulanmış ve sınırlı aralık, artan zaman sırası.
   * Nokta sayısı sınırı aşarsa aralık eşit zaman dilimlerine bölünüp ortalaması alınır
   * (downsample); böylece uzun aralıkta "en eski N nokta" dönüp güncel veri kaybolmaz.
   */
  async getHistory(
    animalId: string,
    userId: string,
    from?: string,
    to?: string,
  ): Promise<TelemetryHistoryPoint[]> {
    const windows = await this.getAssignmentWindows(animalId, userId);
    if (!windows.length) return [];
    return this.queryHistory({ $or: windows }, from, to);
  }

  /**
   * Ortak geçmiş sorgusu (artan zaman sırası, en fazla `maxPoints` nokta).
   * `baseFilter` cihaz/pencere kısıtını taşır; from/to burada doğrulanıp AND'lenir.
   */
  async queryHistory(
    baseFilter: Record<string, unknown>,
    from?: string | Date,
    to?: string | Date,
    maxPoints = TELEMETRY_HISTORY_MAX_POINTS,
  ): Promise<TelemetryHistoryPoint[]> {
    const range = parseTelemetryRange(from, to);
    const match = {
      $and: [baseFilter, { timestamp: { $gte: range.from, $lte: range.to } }],
    };

    // En yeni maxPoints+1 nokta: sinir asilmiyorsa ham veri doner
    const newest = await this.telemetryModel
      .find(match)
      .sort({ timestamp: -1 })
      .limit(maxPoints + 1)
      .select('deviceId timestamp metrics')
      .lean<TelemetryHistoryPoint[]>();

    if (newest.length <= maxPoints) {
      return newest.reverse();
    }

    // Sinir asildi — araligi maxPoints dilime bol, dilim basina ortalama al
    const rangeMs = Math.max(range.to.getTime() - range.from.getTime(), 1000);
    const binSeconds = Math.max(1, Math.ceil(rangeMs / 1000 / maxPoints));

    return this.telemetryModel.aggregate<TelemetryHistoryPoint>([
      { $match: match },
      {
        $group: {
          _id: {
            $dateTrunc: { date: '$timestamp', unit: 'second', binSize: binSeconds },
          },
          deviceId: { $last: '$deviceId' },
          batteryLevel: { $avg: '$metrics.batteryLevel' },
          animalActivity: { $avg: '$metrics.animalActivity' },
          bodyTemperature: { $avg: '$metrics.bodyTemperature' },
          heartRate: { $avg: '$metrics.heartRate' },
          bloodOxygenLevel: { $avg: '$metrics.bloodOxygenLevel' },
          ruminationActivity: { $avg: '$metrics.ruminationActivity' },
          signalStrength: { $avg: '$metrics.signalStrength' },
          // Dilimde bir kez bile kapak acildiysa true
          coverOpen: { $max: '$metrics.coverOpen' },
        },
      },
      { $sort: { _id: 1 } },
      { $limit: maxPoints + 1 },
      {
        $project: {
          _id: 0,
          deviceId: 1,
          timestamp: '$_id',
          metrics: {
            batteryLevel: '$batteryLevel',
            animalActivity: '$animalActivity',
            bodyTemperature: '$bodyTemperature',
            heartRate: '$heartRate',
            bloodOxygenLevel: '$bloodOxygenLevel',
            ruminationActivity: '$ruminationActivity',
            signalStrength: '$signalStrength',
            coverOpen: '$coverOpen',
          },
        },
      },
    ]);
  }

  /** Partner cihaz detayi icin — hayvan atamasindan bagimsiz, dogrudan cihazin son okumasi. */
  async getLatestByDevice(deviceId: Types.ObjectId) {
    return this.telemetryModel.findOne({ deviceId }).sort({ timestamp: -1 });
  }

  /** Partner cihaz detayi icin — son `hours` saatlik cihaz gecmisi (en yeni 1000 nokta, azalan sira). */
  async getHistoryByDevice(deviceId: Types.ObjectId, hours = 24) {
    // Gecersiz/asiri deger gelirse makul sinira cek (en fazla 1 yil)
    const safeHours =
      Number.isFinite(hours) && hours > 0 ? Math.min(hours, 366 * 24) : 24;
    const from = new Date(Date.now() - safeHours * 3600_000);
    return this.telemetryModel
      .find({ deviceId, timestamp: { $gte: from } })
      .sort({ timestamp: -1 })
      .limit(TELEMETRY_HISTORY_MAX_POINTS);
  }

  /**
   * Partner / cihaz detay SSE — hayvan atamasından bağımsız, doğrudan deviceId üzerinden.
   * Heartbeat ve azami ömür `withSseLifecycle` ile eklenir (yetki yalnızca bağlantı
   * anında kontrol edildiği için akış periyodik olarak kapanıp yeniden doğrulanır).
   */
  streamByDevice(
    deviceId: Types.ObjectId,
    mapPayload: (doc: TelemetryDocument) => Record<string, unknown>,
  ): Observable<MessageEvent> {
    const initial$ = from(
      this.telemetryModel.findOne({ deviceId }).sort({ timestamp: -1 }).exec(),
    ).pipe(
      filter((doc): doc is NonNullable<typeof doc> => doc !== null),
      map((doc): MessageEvent => ({ data: mapPayload(doc) })),
    );

    const live$ = this.telemetryEvents
      .observeDevice(deviceId.toString())
      .pipe(map((event): MessageEvent => ({ data: mapPayload(event.doc) })));

    return withSseLifecycle(merge(initial$, live$));
  }
}
