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

export function findType(taxonomy: AnimalTaxonomy, code: string) {
  return taxonomy.types.find((t) => t.code === code);
}

export function getBreedsFromTaxonomy(taxonomy: AnimalTaxonomy, animalType?: string): TaxonomyOption[] {
  if (!animalType) return [];
  return findType(taxonomy, animalType)?.breeds ?? [];
}

export function findLabel(options: TaxonomyOption[], code: string) {
  return options.find((o) => o.code === code)?.label ?? code;
}
