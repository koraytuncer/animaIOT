import { useTranslation } from 'react-i18next';
import { Row, Section } from '@/ui';
import type { Animal } from '../types/animalTypes';
import type { AnimalTaxonomy } from '../types/animalTaxonomyTypes';
import { findBreedLabel, findType } from '../types/animalTaxonomyTypes';
import { formatDate } from '../utils/format';

interface AnimalInfoCardProps {
  animal: Animal;
  taxonomy?: AnimalTaxonomy;
}

/** Hayvan kimlik bilgileri — etiket/değer satırları. */
export function AnimalInfoCard({ animal, taxonomy }: AnimalInfoCardProps) {
  const { t } = useTranslation('animals');

  // Tür/cinsiyet etiketleri istemci çevirisinden gelir (API taksonomi etiketleri yalnız Türkçe);
  // çeviri yoksa taksonomi etiketi, o da yoksa ham kod gösterilir.
  const typeFallback = (taxonomy && findType(taxonomy, animal.animalType)?.label) || animal.animalType;
  const typeLabel = t(`type.${animal.animalType}`, { defaultValue: typeFallback });
  const genderLabel = t(`genderLabel.${animal.gender}`, { defaultValue: animal.gender });

  return (
    <Section title={t('basicInfo')}>
      <Row title={t('earTag')} value={animal.earTag} />
      <Row title={t('animalType')} value={typeLabel} />
      <Row title={t('breed')} value={findBreedLabel(taxonomy, animal.animalType, animal.breed) || '—'} />
      <Row title={t('gender')} value={genderLabel} />
      <Row title={t('birthDate')} value={formatDate(animal.birthDate)} />
    </Section>
  );
}
