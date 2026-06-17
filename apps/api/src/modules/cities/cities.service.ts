import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { City, CityDocument } from './city.schema';
import type { CityTaxonomy } from './city-taxonomy.types';

export type { CityTaxonomy, TaxonomyOption } from './city-taxonomy.types';

@Injectable()
export class CitiesService {
  constructor(
    @InjectModel(City.name) private cityModel: Model<CityDocument>,
  ) {}

  async getTaxonomy(): Promise<CityTaxonomy> {
    const cities = await this.cityModel
      .find({ active: true })
      .sort({ label: 1 })
      .lean();

    return {
      cities: cities.map(({ code, label, districts }) => ({
        code,
        label,
        districts: districts.map(({ code: districtCode, label: districtLabel }) => ({
          code: districtCode,
          label: districtLabel,
        })),
      })),
    };
  }

  async assertLocation(input: { cityCode: string; districtCode?: string }) {
    const city = await this.cityModel
      .findOne({ code: input.cityCode, active: true })
      .lean();
    if (!city) throw new Error('INVALID_CITY');

    if (!input.districtCode) return;

    const validDistrict = city.districts.some(
      (district) => district.code === input.districtCode,
    );
    if (!validDistrict) throw new Error('INVALID_DISTRICT');
  }
}
