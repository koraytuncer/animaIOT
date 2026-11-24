import { PawPrint } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Icon, Text } from '@/components/ui';
import { InfoRow, ListGroup, StatusBadge } from '@/components/widgets';
import type { Animal } from '../types/animalTypes';
import type { AnimalTaxonomy } from '../types/animalTaxonomyTypes';
import { findLabel, findType } from '../types/animalTaxonomyTypes';
import { formatDate } from '../utils/format';

const STATUS_TONE = {
  active: 'success',
  sick: 'warning',
  dead: 'destructive',
  sold: 'muted',
} as const;

interface AnimalInfoCardProps {
  animal: Animal;
  taxonomy?: AnimalTaxonomy;
}

/** Hayvan kimlik özeti — düz başlık + etiket/değer satır grubu. */
export function AnimalInfoCard({ animal, taxonomy }: AnimalInfoCardProps) {
  const { t } = useTranslation('animals');

  const typeLabel = taxonomy
    ? (findType(taxonomy, animal.animalType)?.label ?? animal.animalType)
    : t(`type.${animal.animalType}`, animal.animalType);

  const genderLabel = taxonomy
    ? findLabel(taxonomy.genders, animal.gender)
    : t(`genderLabel.${animal.gender}`, animal.gender);

  return (
    <View className="gap-4">
      <View className="flex-row items-center gap-3">
        <View className="h-14 w-14 items-center justify-center rounded-lg bg-secondary">
          <Icon as={PawPrint} size={26} className="text-foreground" />
        </View>
        <View className="min-w-0 flex-1">
          <Text className="text-xl font-bold text-foreground" numberOfLines={1}>
            {animal.name || animal.earTag}
          </Text>
          <Text className="text-sm text-muted-foreground" numberOfLines={1}>
            {animal.earTag}
          </Text>
        </View>
        <StatusBadge label={t(`status.${animal.status}`)} tone={STATUS_TONE[animal.status] ?? 'muted'} />
      </View>

      <ListGroup withIcon={false}>
        <InfoRow label={t('animalType')} value={typeLabel} />
        <InfoRow label={t('breed')} value={animal.breed} />
        <InfoRow label={t('gender')} value={genderLabel} />
        <InfoRow label={t('birthDate')} value={formatDate(animal.birthDate)} />
      </ListGroup>
    </View>
  );
}
