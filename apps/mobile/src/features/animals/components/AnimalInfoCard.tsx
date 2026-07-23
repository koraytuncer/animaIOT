import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Text } from '@/components/ui';
import type { Animal } from '../types/animalTypes';
import type { AnimalTaxonomy } from '../types/animalTaxonomyTypes';
import { findLabel, findType } from '../types/animalTaxonomyTypes';
import { formatDate } from '../utils/format';

interface AnimalInfoCardProps {
  animal: Animal;
  taxonomy?: AnimalTaxonomy;
}

/** Tek bilgi kutusu — etiket üstte, değer altta (referanstaki "Basic Information" ızgara hücresi). */
function InfoBox({ label, value }: { label: string; value: string }) {
  return (
    <View className="w-[48%] gap-1 rounded-md border border-border bg-card p-3">
      <Text className="text-xs text-muted-foreground" numberOfLines={1}>
        {label}
      </Text>
      <Text className="text-sm font-semibold text-foreground" numberOfLines={1}>
        {value}
      </Text>
    </View>
  );
}

/** Temel bilgiler — her alan kendi kutusunda, 2 kolonlu ızgara (referans yerleşimi). */
export function AnimalInfoCard({ animal, taxonomy }: AnimalInfoCardProps) {
  const { t } = useTranslation('animals');

  const typeLabel = taxonomy
    ? (findType(taxonomy, animal.animalType)?.label ?? animal.animalType)
    : t(`type.${animal.animalType}`, animal.animalType);

  const genderLabel = taxonomy
    ? findLabel(taxonomy.genders, animal.gender)
    : t(`genderLabel.${animal.gender}`, animal.gender);

  const fields = [
    { label: t('earTag'), value: animal.earTag },
    { label: t('animalType'), value: typeLabel },
    { label: t('breed'), value: animal.breed },
    { label: t('gender'), value: genderLabel },
    { label: t('birthDate'), value: formatDate(animal.birthDate) },
    { label: t('statusLabel'), value: t(`status.${animal.status}`) },
  ];

  return (
    <View className="gap-3">
      <Text className="text-base font-semibold text-foreground">{t('basicInfo')}</Text>
      <View className="flex-row flex-wrap justify-between gap-y-3">
        {fields.map((field) => (
          <InfoBox key={field.label} label={field.label} value={field.value} />
        ))}
      </View>
    </View>
  );
}
