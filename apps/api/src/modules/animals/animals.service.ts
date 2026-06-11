import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Animal, AnimalDocument } from './animal.schema';
import { CreateAnimalDto, UpdateAnimalDto } from './animals.dto';

@Injectable()
export class AnimalsService {
  constructor(@InjectModel(Animal.name) private animalModel: Model<AnimalDocument>) {}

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
    return this.animalModel.create({
      ...dto,
      farmId: new Types.ObjectId(dto.farmId),
    });
  }

  async update(id: string, dto: UpdateAnimalDto) {
    await this.findOne(id);
    return this.animalModel.findByIdAndUpdate(id, dto, { new: true });
  }

  async remove(id: string) {
    await this.findOne(id);
    await this.animalModel.findByIdAndDelete(id);
  }
}
