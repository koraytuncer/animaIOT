export interface TaxonomyOption {
  code: string;
  label: string;
}

export interface CityTaxonomy {
  cities: Array<TaxonomyOption & { districts: TaxonomyOption[] }>;
}

export function getDistrictsFromTaxonomy(
  taxonomy: CityTaxonomy,
  cityCode?: string,
): TaxonomyOption[] {
  if (!cityCode) return [];
  return taxonomy.cities.find((city) => city.code === cityCode)?.districts ?? [];
}

export function formatFarmLocation(
  taxonomy: CityTaxonomy | undefined,
  cityCode?: string,
  districtCode?: string,
): string {
  if (!taxonomy || !cityCode) return '-';

  const city = taxonomy.cities.find((entry) => entry.code === cityCode);
  if (!city) return '-';
  if (!districtCode) return city.label;

  const district = city.districts.find((entry) => entry.code === districtCode);
  return district ? `${city.label} / ${district.label}` : city.label;
}
