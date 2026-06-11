import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ANIMAL_GENDER_OPTIONS, AnimalGender } from './animal.enums';
import { AnimalType, AnimalTypeDocument } from './animal-type.schema';
import type { AnimalTaxonomy } from './animal-taxonomy.types';

export type {
  AnimalTaxonomy,
  TaxonomyOption,
  TaxonomyType,
} from './animal-taxonomy.types';

@Injectable()
export class AnimalTypesService {
  constructor(
    @InjectModel(AnimalType.name)
    private animalTypeModel: Model<AnimalTypeDocument>,
  ) {}

  async getTaxonomy(): Promise<AnimalTaxonomy> {
    const types = await this.animalTypeModel
      .find({ active: true })
      .sort({ label: 1 })
      .lean();

    return {
      genders: ANIMAL_GENDER_OPTIONS.map(({ code, label }) => ({
        code,
        label,
      })),
      types: types.map(({ code, label, breeds }) => ({
        code,
        label,
        breeds: breeds.map(({ code: breedCode, label: breedLabel }) => ({
          code: breedCode,
          label: breedLabel,
        })),
      })),
    };
  }

  async assertTaxonomy(input: {
    gender: string;
    animalType: string;
    breed: string;
  }) {
    const validGender = Object.values(AnimalGender).includes(
      input.gender as AnimalGender,
    );
    if (!validGender) throw new Error('INVALID_GENDER');

    const taxonomy = await this.getTaxonomy();
    const matchedType = taxonomy.types.find(
      (entry) => entry.code === input.animalType,
    );
    if (!matchedType) throw new Error('INVALID_ANIMAL_TYPE');
    if (!matchedType.breeds.some((breed) => breed.code === input.breed))
      throw new Error('INVALID_BREED');
  }
}
