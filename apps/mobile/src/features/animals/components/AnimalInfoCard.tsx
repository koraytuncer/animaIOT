import { Frame } from 'panelui-native';
import { useTranslation } from 'react-i18next';
import { InfoRow } from '@/components/InfoRow';
import type { Animal } from '../types/animalTypes';
import type { AnimalTaxonomy } from '../types/animalTaxonomyTypes';
import { findBreedLabel, findType } from '../types/animalTaxonomyTypes';
import { formatDate } from '../utils/format';

interface AnimalInfoCardProps {
  animal: Animal;
  taxonomy?: AnimalTaxonomy;
}

/** Hayvan kimlik bilgileri — PanelUI `Frame` içinde etiket/değer satırları. */
export function AnimalInfoCard({ animal, taxonomy }: AnimalInfoCardProps) {
  const { t } = useTranslation('animals');

  // Tür/cinsiyet etiketleri istemci çevirisinden gelir (API taksonomi etiketleri yalnız Türkçe);
  // çeviri yoksa taksonomi etiketi, o da yoksa ham kod gösterilir.
  const typeFallback = (taxonomy && findType(taxonomy, animal.animalType)?.label) || animal.animalType;
  const typeLabel = t(`type.${animal.animalType}`, { defaultValue: typeFallback });
  const genderLabel = t(`genderLabel.${animal.gender}`, { defaultValue: animal.gender });

  return (
    <Frame>
      <Frame.Header>
        <Frame.Title>{t('basicInfo')}</Frame.Title>
      </Frame.Header>
      <Frame.Panel>
        <InfoRow label={t('animalType')} value={typeLabel} />
        <InfoRow label={t('breed')} value={findBreedLabel(taxonomy, animal.animalType, animal.breed)} />
        <InfoRow label={t('gender')} value={genderLabel} />
        <InfoRow label={t('birthDate')} value={formatDate(animal.birthDate)} />
      </Frame.Panel>
    </Frame>
  );
}
