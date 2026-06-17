import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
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
      cities: cities.map((city) => ({
        _id: city._id.toString(),
        code: city.code,
        label: city.label,
        districts: city.districts.map((d) => ({
          _id: d._id.toString(),
          code: d.code,
          label: d.label,
        })),
      })),
    };
  }

  async assertLocation(input: { cityId: string; districtId?: string }) {
    const city = await this.cityModel
      .findOne({ _id: new Types.ObjectId(input.cityId), active: true })
      .lean();
    if (!city) throw new Error('INVALID_CITY');

    if (!input.districtId) return;

    const validDistrict = city.districts.some(
      (d) => d._id.toString() === input.districtId,
    );
    if (!validDistrict) throw new Error('INVALID_DISTRICT');
  }
}
