export interface TaxonomyOption {
  _id: string;
  code: string;
  label: string;
}

export interface CityTaxonomy {
  cities: Array<TaxonomyOption & { districts: TaxonomyOption[] }>;
}

export function getDistrictsFromTaxonomy(
  taxonomy: CityTaxonomy,
  cityId?: string,
): TaxonomyOption[] {
  if (!cityId) return [];
  return taxonomy.cities.find((city) => city._id === cityId)?.districts ?? [];
}

export function formatFarmLocation(
  taxonomy: CityTaxonomy | undefined,
  cityId?: string,
  districtId?: string,
): string {
  if (!taxonomy || !cityId) return '-';

  const city = taxonomy.cities.find((entry) => entry._id === cityId);
  if (!city) return '-';
  if (!districtId) return city.label;

  const district = city.districts.find((entry) => entry._id === districtId);
  return district ? `${city.label} / ${district.label}` : city.label;
}
