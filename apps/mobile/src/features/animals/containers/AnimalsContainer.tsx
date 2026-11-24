import { useRouter } from 'expo-router';
import { PawPrint, Plus } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { FlatList, RefreshControl } from 'react-native';
import { Button, Icon } from '@/components/ui';
import { Screen } from '@/components/common/Screen';
import { ScreenHeader } from '@/components/common/ScreenHeader';
import {
  EmptyState,
  ErrorState,
  ListRow,
  ListSeparator,
  ListSkeleton,
  StatusBadge,
  rowPosition,
} from '@/components/widgets';
import { useThemeColors } from '@/lib/colors';
import { useActiveFarmId } from '@/features/farms/hooks/useActiveFarmId';
import { useAnimals } from '../hooks/useAnimals';

const STATUS_TONE = {
  active: 'success',
  sick: 'warning',
  dead: 'destructive',
  sold: 'muted',
} as const;

/**
 * Hayvan listesi — satıra dokununca detay açılır; düzenleme/silme detay sayfasındadır,
 * ekleme/düzenleme tam ekran form sayfasıdır (`/animals/new`, `/animals/edit/[id]`).
 */
export function AnimalsContainer() {
  const { t } = useTranslation('animals');
  const router = useRouter();
  const colors = useThemeColors();
  const farmId = useActiveFarmId();
  const {
    data: animals,
    isPending,
    isError,
    refetch,
    isRefetching,
  } = useAnimals(farmId, { enabled: !!farmId });

  if (isPending && !!farmId) return <ListSkeleton />;

  const list = animals ?? [];
  const canCreate = !!farmId;
  const openCreate = () => router.push('/animals/new');

  return (
    <Screen>
      <ScreenHeader
        title={t('title')}
        subtitle={t('description')}
        right={
          canCreate ? (
            <Button size="sm" onPress={openCreate}>
              <Icon as={Plus} size={16} className="text-primary-foreground" />
              {t('new')}
            </Button>
          ) : undefined
        }
      />

      {isError && !animals ? (
        <ErrorState onRetry={() => void refetch()} retrying={isRefetching} />
      ) : (
        <FlatList
          data={list}
          keyExtractor={(item) => item._id}
          contentContainerClassName="flex-grow px-4 pb-6"
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={() => void refetch()}
              tintColor={colors.mutedForeground}
            />
          }
          ItemSeparatorComponent={ListSeparator}
          ListEmptyComponent={
            <EmptyState
              icon={PawPrint}
              title={t('empty')}
              description={t('emptyDescription')}
              actionLabel={canCreate ? t('new') : undefined}
              onAction={canCreate ? openCreate : undefined}
            />
          }
          renderItem={({ item, index }) => (
            <ListRow
              position={rowPosition(index, list.length)}
              title={item.name || item.earTag}
              subtitle={`${item.earTag} · ${item.breed}`}
              icon={PawPrint}
              iconTintClassName="bg-success/10"
              iconClassName="text-success"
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
      )}
    </Screen>
  );
}
