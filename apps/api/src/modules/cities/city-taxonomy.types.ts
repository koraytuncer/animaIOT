export interface TaxonomyOption {
  _id: string;
  code: string;
  label: string;
}

export interface CityTaxonomy {
  cities: Array<TaxonomyOption & { districts: TaxonomyOption[] }>;
}
