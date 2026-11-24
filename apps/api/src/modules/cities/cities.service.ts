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

  async getTaxonomy(countryCode?: string): Promise<CityTaxonomy> {
    const filter: Record<string, unknown> = { active: true };
    if (countryCode) filter.countryCode = countryCode;

    const cities = await this.cityModel
      .find(filter)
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
      .findOne({ _id: input.cityId, active: true })
      .lean();
    if (!city) throw new Error('INVALID_CITY');

    if (!input.districtId) return;

    const validDistrict = city.districts.some(
      (d) => d._id.toString() === input.districtId,
    );
    if (!validDistrict) throw new Error('INVALID_DISTRICT');
  }

  async getCountryCodeByCityId(cityId: string): Promise<string | null> {
    const city = await this.cityModel
      .findOne({ _id: cityId })
      .select('countryCode')
      .lean();
    return city?.countryCode ?? null;
  }

  /** cityId/districtId'yi "Şehir / İlçe" gösterim metnine çözer — admin gibi taxonomy fetch etmeyen istemciler için. */
  async resolveLocationLabel(cityId?: string, districtId?: string): Promise<string | undefined> {
    if (!cityId) return undefined;
    const city = await this.cityModel.findOne({ _id: cityId }).lean();
    if (!city) return undefined;
    if (!districtId) return city.label;
    const district = city.districts.find((d) => d._id.toString() === districtId);
    return district ? `${city.label} / ${district.label}` : city.label;
  }

  /**
   * Birden fazla kaydın lokasyon etiketini tek sorguda çözer (liste ekranlarında N+1 önler).
   * Dönen dizi girdi sırasıyla birebir eşleşir.
   */
  async resolveLocationLabels(
    items: Array<{ cityId?: string; districtId?: string }>,
  ): Promise<Array<string | undefined>> {
    const cityIds = [...new Set(items.map((i) => i.cityId).filter((id): id is string => !!id))];
    if (cityIds.length === 0) return items.map(() => undefined);

    const cities = await this.cityModel.find({ _id: { $in: cityIds } }).lean();
    const byId = new Map(cities.map((city) => [city._id.toString(), city]));

    return items.map(({ cityId, districtId }) => {
      const city = cityId ? byId.get(cityId) : undefined;
      if (!city) return undefined;
      if (!districtId) return city.label;
      const district = city.districts.find((d) => d._id.toString() === districtId);
      return district ? `${city.label} / ${district.label}` : city.label;
    });
  }
}
