import {
  BadRequestException,
  Injectable,
  NotFoundException,
  type MessageEvent,
} from '@nestjs/common';
import { InjectConnection, InjectModel } from '@nestjs/mongoose';
import { Connection, Model, Types } from 'mongoose';
import { from, merge, NEVER, filter, map, switchMap, type Observable } from 'rxjs';
import { Animal, AnimalDocument } from './animal.schema';
import { AnimalTypesService } from './animal-types.service';
import { CreateAnimalDto, UpdateAnimalDto } from './animals.dto';
import { FarmsService } from '../farms/farms.service';
import { MESSAGES } from '../../common/messages';
import { Assignment, AssignmentDocument } from '../assignments/assignment.schema';
import { Device, DeviceDocument } from '../devices/device.schema';
import { Telemetry, TelemetryDocument } from '../telemetry/telemetry.schema';
import { TelemetryEventsService } from '../telemetry/telemetry-events.service';
import { softDeletePatch } from '../../common/database/soft-delete.plugin';
import { runInTransaction } from '../../common/database/transaction.helper';
import { parseTelemetryRange } from '../telemetry/utils/telemetry-range.util';
import { withSseLifecycle } from '../telemetry/utils/sse-lifecycle.util';
import { resolveListWindow } from '../../common/dto/pagination-query.dto';
import {
  farmIdScopeFilter,
  refIdIn,
  userFarmIdsScopeFilter,
} from '../../common/database/farm-scope.util';

@Injectable()
export class AnimalsService {
  constructor(
    @InjectModel(Animal.name) private animalModel: Model<AnimalDocument>,
    @InjectModel(Assignment.name) private assignmentModel: Model<AssignmentDocument>,
    @InjectModel(Device.name) private deviceModel: Model<DeviceDocument>,
    @InjectModel(Telemetry.name) private telemetryModel: Model<TelemetryDocument>,
    @InjectConnection() private connection: Connection,
    private animalTypesService: AnimalTypesService,
    private farmsService: FarmsService,
    private telemetryEvents: TelemetryEventsService,
  ) {}

  private async assertTaxonomy(dto: {
    gender: string;
    animalType: string;
    breed: string;
  }) {
    try {
      await this.animalTypesService.assertTaxonomy(dto);
    } catch (error) {
      const code = error instanceof Error ? error.message : 'INVALID_TAXONOMY';
      const messages: Record<string, string> = {
        INVALID_GENDER: MESSAGES.animals.error.invalidGender,
        INVALID_ANIMAL_TYPE: MESSAGES.animals.error.invalidAnimalType,
        INVALID_BREED: MESSAGES.animals.error.invalidBreed,
      };
      throw new BadRequestException(
        messages[code] ?? MESSAGES.animals.error.invalidTaxonomy,
      );
    }
  }

  async findAll(userId: string, farmId?: string) {
    if (farmId) {
      // Çiftlik bu kullanıcıya ait mi? (404/403 farmsService'ten gelir)
      await this.farmsService.findOne(farmId, userId);
      return this.animalModel.find(farmIdScopeFilter(farmId)).limit(resolveListWindow().limit);
    }
    const farmIds = await this.farmsService.getUserFarmIds(userId);
    return this.animalModel
      .find(userFarmIdsScopeFilter(farmIds))
      .limit(resolveListWindow().limit);
  }

  /** Sahiplik doğrulamalı tekil erişim — diğer modüller de bunu kullanır. */
  async findOne(id: string, userId: string) {
    const animal = await this.animalModel.findById(id);
    if (!animal) throw new NotFoundException(MESSAGES.animals.error.notFound);
    await this.farmsService.findOne(animal.farmId.toString(), userId);
    return animal;
  }

  async checkEarTag(earTag: string, excludeId?: string) {
    const query: Record<string, unknown> = { earTag };
    if (excludeId) {
      query._id = { $ne: excludeId };
    }
    const exists = await this.animalModel.exists(query);
    return { exists: Boolean(exists) };
  }

  /** Hayvanin su anki aktif atamasi (varsa) — cihaz yoksa null. */
  private async findActiveAssignment(animalId: string) {
    return this.assignmentModel.findOne({
      animalId: refIdIn(animalId),
      endDate: null,
    });
  }

  async getDetail(id: string, userId: string) {
    const animal = await this.findOne(id, userId);

    const assignment = await this.findActiveAssignment(id);
    if (!assignment) {
      return { animal, telemetry: null, device: null };
    }

    const device = await this.deviceModel.findById(assignment.deviceId);
    if (!device) {
      return { animal, telemetry: null, device: null };
    }

    const latest = await this.telemetryModel
      .findOne({ deviceId: device._id, timestamp: { $gte: assignment.startDate } })
      .sort({ timestamp: -1 });

    return {
      animal,
      telemetry: latest ? this.toAnimalTelemetry(latest) : null,
      device: {
        deviceCode: device.deviceCode,
        battery: latest?.metrics.batteryLevel ?? 0,
        coverStatus: (latest?.metrics.coverOpen ? 'open' : 'closed'),
        lastCommunication: (device.lastSeenAt ?? assignment.startDate).toISOString(),
      },
    };
  }

  private toAnimalTelemetry(doc: TelemetryDocument) {
    return {
      animalActivity: doc.metrics.animalActivity,
      rumination: doc.metrics.ruminationActivity,
      bodyTemperature: doc.metrics.bodyTemperature,
      heartRate: doc.metrics.heartRate,
      bloodOxygen: doc.metrics.bloodOxygenLevel,
      battery: doc.metrics.batteryLevel,
      coverOpen: doc.metrics.coverOpen,
      updatedAt: doc.timestamp.toISOString(),
    };
  }

  /** Hayvanın aktif atama cihazını sahiplik doğrulamasıyla çözer. */
  private async resolveActiveDevice(id: string, userId: string) {
    await this.findOne(id, userId); // sahiplik — yetkisizde fırlatır
    const assignment = await this.findActiveAssignment(id);
    if (!assignment) return null;
    return { deviceId: assignment.deviceId, startDate: assignment.startDate };
  }

  /**
   * Canlı telemetri SSE akışı: ilk anlık okuma + o cihaza ait yeni okumalar.
   * Gerçek cihaz verisi (MQTT/HTTP ingest → save → publish) — istemci tarafı simülasyon yok.
   */
  streamTelemetry(id: string, userId: string): Observable<MessageEvent> {
    return from(this.resolveActiveDevice(id, userId)).pipe(
      switchMap((ctx) => {
        // Aktif cihaz yoksa bağlantı açık kalır ama veri akmaz (yeniden bağlanma döngüsü olmaz).
        if (!ctx) return NEVER;
        const { deviceId, startDate } = ctx;
        const deviceKey = deviceId.toString();

        const initial$ = from(
          this.telemetryModel
            .findOne({ deviceId, timestamp: { $gte: startDate } })
            .sort({ timestamp: -1 })
            .exec(),
        ).pipe(
          filter((doc): doc is NonNullable<typeof doc> => doc !== null),
          map((doc): MessageEvent => ({ data: this.toAnimalTelemetry(doc) })),
        );

        const live$ = this.telemetryEvents.observeDevice(deviceKey).pipe(
          map((event): MessageEvent => ({ data: this.toAnimalTelemetry(event.doc) })),
        );

        return merge(initial$, live$);
      }),
      // Heartbeat + azami ömür: proxy idle kapanmasını önler, süre dolunca istemci yeniden
      // bağlanır ve JWT + sahiplik kontrolü tekrar çalışır.
      (source$) => withSseLifecycle(source$),
    );
  }

  /**
   * Belirtilen tarih araligi icin gercek telemetri gecmisi.
   * Hayvanin atama pencereleri (bu hayvanda hangi cihazin ne zaman oldugu) birlestirilir,
   * boylece cihaz degisikliginde onceki cihazin verisi karismaz.
   */
  async getHistory(id: string, userId: string, from?: string, to?: string) {
    await this.findOne(id, userId);

    const assignments = await this.assignmentModel
      .find({ animalId: refIdIn(id) })
      .sort({ startDate: 1 });
    if (!assignments.length) return [];

    const windows = assignments.map((a) => ({
      deviceId: a.deviceId,
      timestamp: { $gte: a.startDate, $lte: a.endDate ?? new Date() },
    }));

    const filter: Record<string, unknown> = { $or: windows };
    if (from || to) {
      // Geçersiz tarih / ters aralık 400 döner; aşırı geniş aralık en yeni veriye doğru daraltılır.
      const range = parseTelemetryRange(from, to);
      filter.timestamp = { $gte: range.from, $lte: range.to };
    }

    // En yeni 2000 nokta alinir ve grafik icin eskiden yeniye cevrilir — uzun araliklarda
    // kesilen kisim en eski veridir (onceden en guncel veri sessizce dusuyordu).
    const docs = (
      await this.telemetryModel.find(filter).sort({ timestamp: -1 }).limit(2000)
    ).reverse();

    return docs.map((doc) => ({
      date: doc.timestamp.toISOString(),
      animalActivity: doc.metrics.animalActivity,
      rumination: doc.metrics.ruminationActivity,
      bodyTemperature: doc.metrics.bodyTemperature,
      heartRate: doc.metrics.heartRate,
      bloodOxygen: doc.metrics.bloodOxygenLevel,
    }));
  }

  async create(userId: string, dto: CreateAnimalDto) {
    await this.farmsService.findOne(dto.farmId, userId);
    await this.assertTaxonomy(dto);
    return this.animalModel.create({
      ...dto,
      farmId: new Types.ObjectId(dto.farmId),
    });
  }

  async update(id: string, userId: string, dto: UpdateAnimalDto) {
    const existing = await this.findOne(id, userId);
    const merged = {
      gender: dto.gender ?? existing.gender,
      animalType: dto.animalType ?? existing.animalType,
      breed: dto.breed ?? existing.breed,
    };
    await this.assertTaxonomy(merged);
    return this.animalModel.findByIdAndUpdate(id, dto, { returnDocument: 'after' });
  }

  async remove(id: string, userId: string) {
    await this.findOne(id, userId);
    await runInTransaction(this.connection, async (session) => {
      // Hayvanin acik atamalari ayni transaction'da kapatilir — aksi halde cihaz
      // silinmis hayvana bagli kalir, ne serbest birakilabilir ne yeniden atanabilir.
      await this.assignmentModel.updateMany(
        { animalId: refIdIn(id), endDate: null },
        { endDate: new Date() },
        { session },
      );
      // Soft delete — kayit korunur, sorgulardan otomatik dislanir
      await this.animalModel.findByIdAndUpdate(id, softDeletePatch(userId), { session });
    });
  }
}
