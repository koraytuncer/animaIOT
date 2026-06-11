export interface TaxonomyOption {
  code: string;
  label: string;
}

export interface TaxonomyType extends TaxonomyOption {
  breeds: TaxonomyOption[];
}

export interface AnimalTaxonomy {
  genders: TaxonomyOption[];
  types: TaxonomyType[];
}
