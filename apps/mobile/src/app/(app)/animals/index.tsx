import { useRouter } from 'expo-router';
import { PawPrint } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { FlatList } from 'react-native';
import { Screen } from '@/components/common/Screen';
import { ScreenHeader } from '@/components/common/ScreenHeader';
import { EmptyState, ListRowCard, ListSkeleton, StatusBadge } from '@/components/widgets';
import { TAB_BAR_CONTENT_INSET } from '@/lib/styles';
import { useAnimals } from '@/features/animals/hooks/useAnimals';
import { useFarms } from '@/features/farms/hooks/useFarms';
import { useFarmStore } from '@/store/farmStore';

const STATUS_TONE = {
  active: 'success',
  sick: 'warning',
  dead: 'destructive',
  sold: 'muted',
} as const;

export default function AnimalsScreen() {
  const { t } = useTranslation('animals');
  const router = useRouter();
  const { data: farms } = useFarms();
  const activeFarmId = useFarmStore((s) => s.activeFarmId);
  const farmId = activeFarmId ?? farms?.[0]?._id;
  const { data: animals = [], isLoading } = useAnimals(farmId, { enabled: !!farmId });

  if (isLoading) return <ListSkeleton />;

  return (
    <Screen>
      <ScreenHeader title={t('title')} subtitle={t('description')} />

      <FlatList
        data={animals}
        keyExtractor={(item) => item._id}
        contentContainerClassName="gap-3 px-4"
        contentContainerStyle={{ paddingBottom: TAB_BAR_CONTENT_INSET, flexGrow: 1 }}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <EmptyState icon={PawPrint} title={t('empty')} description={t('emptyDescription')} />
        }
        renderItem={({ item }) => (
          <ListRowCard
            title={item.name || item.earTag}
            subtitle={`${item.earTag} · ${item.breed}`}
            icon={PawPrint}
            iconTintClassName="bg-success/10"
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
