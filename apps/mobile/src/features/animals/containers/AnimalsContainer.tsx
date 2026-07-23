import { useRouter } from 'expo-router';
import { PawPrint, Plus } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { FlatList } from 'react-native';
import { Button, Icon } from '@/components/ui';
import { Screen } from '@/components/common/Screen';
import { ScreenHeader } from '@/components/common/ScreenHeader';
import { EmptyState, ListRow, ListRowSeparator, ListSkeleton, StatusBadge } from '@/components/widgets';
import { TAB_BAR_CONTENT_INSET } from '@/lib/styles';
import { useAnimalTaxonomy } from '../hooks/useAnimalTaxonomy';
import { useAnimals } from '../hooks/useAnimals';
import { useFarms } from '@/features/farms/hooks/useFarms';
import { useFarmStore } from '@/store/farmStore';

const STATUS_TONE = {
  active: 'success',
  sick: 'warning',
  dead: 'destructive',
  sold: 'muted',
} as const;

export function AnimalsContainer() {
  const { t } = useTranslation('animals');
  const router = useRouter();
  const { data: farms } = useFarms();
  const activeFarmId = useFarmStore((s) => s.activeFarmId);
  const farmId = activeFarmId ?? farms?.[0]?._id;
  const { data: taxonomy } = useAnimalTaxonomy();
  const { data: animals = [], isLoading } = useAnimals(farmId, { enabled: !!farmId });

  if (isLoading || !taxonomy) return <ListSkeleton />;

  return (
    <Screen>
      <ScreenHeader
        title={t('title')}
        subtitle={t('description')}
        right={
          farmId ? (
            <Button size="sm" onPress={() => router.push('/animals/new')}>
              <Icon as={Plus} size={16} className="text-primary-foreground" />
              {t('new')}
            </Button>
          ) : undefined
        }
      />

      <FlatList
        data={animals}
        keyExtractor={(item) => item._id}
        contentContainerStyle={{ paddingBottom: TAB_BAR_CONTENT_INSET, flexGrow: 1 }}
        showsVerticalScrollIndicator={false}
        ItemSeparatorComponent={ListRowSeparator}
        ListEmptyComponent={
          <EmptyState
            icon={PawPrint}
            title={t('empty')}
            description={t('emptyDescription')}
            actionLabel={farmId ? t('new') : undefined}
            onAction={farmId ? () => router.push('/animals/new') : undefined}
          />
        }
        renderItem={({ item }) => (
          <ListRow
            title={item.name || item.earTag}
            subtitle={`${item.earTag} · ${item.breed}`}
            icon={PawPrint}
            iconTintClassName="bg-success/10"
            iconColorClassName="text-success"
            showChevron
            onPress={() => router.push(`/animals/${item._id}`)}
            trailing={
              <StatusBadge
                label={t(`status.${item.status}`)}
                tone={STATUS_TONE[item.status as keyof typeof STATUS_TONE] ?? 'muted'}
              />
            }
          />
        )}
      />
    </Screen>
  );
}
