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

@Injectable()
export class AnimalsService {
  constructor(
    @InjectModel(Animal.name) private animalModel: Model<AnimalDocument>,
    private animalTypesService: AnimalTypesService,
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
        INVALID_GENDER: 'Geçersiz cinsiyet',
        INVALID_ANIMAL_TYPE: 'Geçersiz hayvan tipi',
        INVALID_BREED: 'Seçilen ırk hayvan tipi ile uyumlu değil',
      };
      throw new BadRequestException(
        messages[code] ?? 'Geçersiz hayvan sınıflandırması',
      );
    }
  }

  async findAll(farmId?: string) {
    const filter = farmId ? { farmId: new Types.ObjectId(farmId) } : {};
    return this.animalModel.find(filter);
  }

  async findOne(id: string) {
    const animal = await this.animalModel.findById(id);
    if (!animal) throw new NotFoundException('Animal not found');
    return animal;
  }

  async create(dto: CreateAnimalDto) {
    await this.assertTaxonomy(dto);
    return this.animalModel.create({
      ...dto,
      farmId: new Types.ObjectId(dto.farmId),
    });
  }

  async update(id: string, dto: UpdateAnimalDto) {
    const existing = await this.findOne(id);
    const merged = {
      gender: dto.gender ?? existing.gender,
      animalType: dto.animalType ?? existing.animalType,
      breed: dto.breed ?? existing.breed,
    };
    await this.assertTaxonomy(merged);
    return this.animalModel.findByIdAndUpdate(id, dto, { new: true });
  }

  async remove(id: string) {
    await this.findOne(id);
    await this.animalModel.findByIdAndDelete(id);
  }
}
