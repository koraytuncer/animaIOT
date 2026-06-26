import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Animal, AnimalDocument } from './animal.schema';
import { AnimalTypesService } from './animal-types.service';
import { CreateAnimalDto, UpdateAnimalDto } from './animals.dto';
import { FarmsService } from '../farms/farms.service';
import { MESSAGES } from '../../common/messages';

@Injectable()
export class AnimalsService {
  constructor(
    @InjectModel(Animal.name) private animalModel: Model<AnimalDocument>,
    private animalTypesService: AnimalTypesService,
    private farmsService: FarmsService,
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
      return this.animalModel.find({ farmId: new Types.ObjectId(farmId) });
    }
    const farmIds = await this.farmsService.getUserFarmIds(userId);
    return this.animalModel.find({ farmId: { $in: farmIds } });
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
      query._id = { $ne: new Types.ObjectId(excludeId) };
    }
    const exists = await this.animalModel.exists(query);
    return { exists: Boolean(exists) };
  }

  async getDetail(id: string, userId: string) {
    const animal = await this.findOne(id, userId);

    // Mock telemetri verisi — gerçek cihaz entegrasyonunda değişecek
    const now = new Date();
    const telemetry = {
      animalActivity: 72,
      breedingActivity: 15,
      bodyTemperature: 38.6,
      heartRate: 68,
      bloodOxygen: 97,
      updatedAt: now.toISOString(),
    };

    const device = {
      deviceCode: 'ESP32-SENSOR-001',
      battery: 84,
      coverStatus: 'closed' as const,
      lastCommunication: new Date(
        now.getTime() - 12 * 60 * 1000,
      ).toISOString(),
    };

    return {
      animal,
      telemetry,
      device,
    };
  }

  /**
   * Belirtilen tarih aralığı için günlük telemetri geçmişi.
   * from/to verilmezse son 30 gün döner. Mock veri deterministiktir
   * (aynı gün her zaman aynı değer) — gerçek cihaz entegrasyonunda
   * bu metot zaman serisi koleksiyonundan okuyacak.
   */
  async getHistory(id: string, userId: string, from?: string, to?: string) {
    await this.findOne(id, userId);

    const end = to ? new Date(to) : new Date();
    const start = from
      ? new Date(from)
      : (() => {
          const d = new Date(end);
          d.setDate(d.getDate() - 29);
          return d;
        })();

    // Geçersiz / ters aralık koruması
    if (start > end) return [];

    // Aşırı geniş aralıkları sınırla (max ~366 gün)
    const dayMs = 24 * 60 * 60 * 1000;
    const totalDays = Math.min(
      Math.floor((end.getTime() - start.getTime()) / dayMs) + 1,
      366,
    );

    // Deterministik pseudo-random: gün damgasına bağlı
    const seeded = (seed: number) => {
      const x = Math.sin(seed) * 10000;
      return x - Math.floor(x);
    };

    return Array.from({ length: totalDays }, (_, i) => {
      const date = new Date(start);
      date.setDate(date.getDate() + i);
      const daySeed = Math.floor(date.getTime() / dayMs);
      return {
        date: date.toISOString().slice(0, 10),
        animalActivity: Math.round(40 + seeded(daySeed) * 50),
        bodyTemperature: +(38.2 + seeded(daySeed + 1) * 0.8).toFixed(1),
        heartRate: Math.round(60 + seeded(daySeed + 2) * 20),
        bloodOxygen: Math.round(94 + seeded(daySeed + 3) * 5),
        breedingActivity: Math.round(5 + seeded(daySeed + 4) * 25),
      };
    });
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
    await this.animalModel.findByIdAndDelete(id);
  }
}
