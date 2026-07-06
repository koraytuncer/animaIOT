import { ImagePlus } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Card, CardContent, Icon, Text } from '@/components/ui';
import { StatusBadge } from '@/components/widgets';
import { softShadow } from '@/lib/styles';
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

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View className="flex-row items-center justify-between gap-4 py-2.5">
      <Text className="text-sm text-muted-foreground">{label}</Text>
      <Text className="text-sm font-semibold text-foreground">{value}</Text>
    </View>
  );
}

export function AnimalInfoCard({ animal, taxonomy }: AnimalInfoCardProps) {
  const { t } = useTranslation('animals');

  const typeLabel = taxonomy
    ? (findType(taxonomy, animal.animalType)?.label ?? animal.animalType)
    : t(`type.${animal.animalType}`, animal.animalType);

  const genderLabel = taxonomy
    ? findLabel(taxonomy.genders, animal.gender)
    : t(`genderLabel.${animal.gender}`, animal.gender);

  return (
    <Card style={softShadow} className="overflow-hidden">
      <View className="items-center border-b border-border/60 p-5">
        <View className="aspect-square w-full max-w-[200px] items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-border bg-muted/30">
          <Icon as={ImagePlus} size={32} className="text-muted-foreground" />
          <Text className="text-sm font-medium text-muted-foreground">{t('uploadImage')}</Text>
        </View>
        <Text className="mt-4 text-xl font-bold text-foreground">{animal.name || animal.earTag}</Text>
        <Text className="text-sm text-muted-foreground">{animal.earTag}</Text>
      </View>

      <CardContent className="gap-0 px-5 pb-5">
        <InfoRow label={t('animalType')} value={typeLabel} />
        <InfoRow label={t('breed')} value={animal.breed} />
        <InfoRow label={t('gender')} value={genderLabel} />
        <InfoRow label={t('birthDate')} value={formatDate(animal.birthDate)} />
        <View className="flex-row items-center justify-between gap-4 py-2.5">
          <Text className="text-sm text-muted-foreground">{t('statusLabel')}</Text>
          <StatusBadge
            label={t(`status.${animal.status}`)}
            tone={STATUS_TONE[animal.status] ?? 'muted'}
          />
        </View>
      </CardContent>
    </Card>
  );
}
