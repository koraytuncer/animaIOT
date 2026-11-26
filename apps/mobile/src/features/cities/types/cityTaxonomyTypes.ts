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

/**
 * İl/ilçe etiketleri veride BÜYÜK HARF gelir; arayüzde baş harfleri büyük gösterilir.
 * Türkçe kurallarıyla çevrilir (I → ı, İ → i).
 */
function toTitleCase(label: string): string {
  return label
    .toLocaleLowerCase('tr-TR')
    .replace(/(^|[\s/(-])(\S)/g, (_m, sep: string, ch: string) => sep + ch.toLocaleUpperCase('tr-TR'));
}

/** Çiftlik konumu — "İlçe, İl" (ilçe yoksa yalnız il). */
export function formatFarmLocation(
  taxonomy: CityTaxonomy | undefined,
  cityId?: string,
  districtId?: string,
): string {
  if (!taxonomy || !cityId) return '-';

  const city = taxonomy.cities.find((entry) => entry._id === cityId);
  if (!city) return '-';
  const cityLabel = toTitleCase(city.label);
  if (!districtId) return cityLabel;

  const district = city.districts.find((entry) => entry._id === districtId);
  return district ? `${toTitleCase(district.label)}, ${cityLabel}` : cityLabel;
}
