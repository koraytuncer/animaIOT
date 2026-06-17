export interface TaxonomyOption {
  code: string;
  label: string;
}

export interface CityTaxonomy {
  cities: Array<TaxonomyOption & { districts: TaxonomyOption[] }>;
}
