import { CircleCheck, Pencil, Plus, Trash2, Warehouse } from 'lucide-react-native';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, FlatList, RefreshControl } from 'react-native';
import { Button, Icon } from '@/components/ui';
import { Screen } from '@/components/common/Screen';
import { ScreenHeader } from '@/components/common/ScreenHeader';
import {
  ActionSheet,
  EmptyState,
  ErrorState,
  ListRow,
  ListSeparator,
  ListSkeleton,
  RowMoreButton,
  StatusBadge,
  rowPosition,
  type ActionSheetItem,
} from '@/components/widgets';
import { useThemeColors } from '@/lib/colors';
import { useCities } from '@/features/cities/hooks/useCities';
import { formatFarmLocation } from '@/features/cities/types/cityTaxonomyTypes';
import { FarmFormSheet } from '../components/FarmFormSheet';
import { useActiveFarmId } from '../hooks/useActiveFarmId';
import { useDeleteFarm, useFarms } from '../hooks/useFarms';
import type { Farm } from '../types/farmTypes';
import { useFarmStore } from '@/store/farmStore';

export function FarmsContainer() {
  const { t } = useTranslation('farms');
  const colors = useThemeColors();
  const { data: farms, isPending, isError, refetch, isRefetching } = useFarms();
  const { data: cityTaxonomy } = useCities();
  const deleteFarm = useDeleteFarm();
  const activeFarmId = useActiveFarmId();
  const setActiveFarm = useFarmStore((s) => s.setActiveFarm);
  const [formOpen, setFormOpen] = useState(false);
  const [editFarm, setEditFarm] = useState<Farm | null>(null);
  const [menuFarm, setMenuFarm] = useState<Farm | null>(null);

  function confirmDelete(farm: Farm) {
    Alert.alert(t('deleteTitle'), t('deleteDescription'), [
      { text: t('common:actions.cancel'), style: 'cancel' },
      {
        text: t('common:actions.delete'),
        style: 'destructive',
        onPress: () => deleteFarm.mutate(farm._id),
      },
    ]);
  }

  function openCreate() {
    setEditFarm(null);
    setFormOpen(true);
  }

  if (isPending) return <ListSkeleton />;

  const list = farms ?? [];

  // Aksiyonlar seçili çiftliği closure ile taşır — sheet kapanıp state sıfırlansa da doğru kayda uygulanır.
  const menuActions: ActionSheetItem[] = menuFarm
    ? [
        ...(menuFarm._id !== activeFarmId
          ? [
              {
                key: 'activate',
                label: t('setActive'),
                icon: CircleCheck,
                onPress: () => setActiveFarm(menuFarm._id),
              },
            ]
          : []),
        {
          key: 'edit',
          label: t('common:actions.edit'),
          icon: Pencil,
          onPress: () => {
            setEditFarm(menuFarm);
            setFormOpen(true);
          },
        },
        {
          key: 'delete',
          label: t('common:actions.delete'),
          icon: Trash2,
          destructive: true,
          onPress: () => confirmDelete(menuFarm),
        },
      ]
    : [];

  return (
    <Screen>
      <ScreenHeader
        title={t('title')}
        subtitle={t('description')}
        right={
          <Button size="sm" onPress={openCreate}>
            <Icon as={Plus} size={16} className="text-primary-foreground" />
            {t('new')}
          </Button>
        }
      />

      {isError && !farms ? (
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
              icon={Warehouse}
              title={t('empty')}
              description={t('emptyDescription')}
              actionLabel={t('new')}
              onAction={openCreate}
            />
          }
          renderItem={({ item, index }) => {
            const isActive = item._id === activeFarmId;
            return (
              <ListRow
                position={rowPosition(index, list.length)}
                title={item.name}
                subtitle={formatFarmLocation(cityTaxonomy, item.cityId, item.districtId)}
                icon={Warehouse}
                onPress={() => setActiveFarm(item._id)}
                accessibilityState={{ selected: isActive }}
                trailing={
                  <>
                    {isActive ? <StatusBadge label={t('activeFarm')} tone="success" /> : null}
                    <RowMoreButton
                      label={`${item.name}: ${t('common:actions.more')}`}
                      onPress={() => setMenuFarm(item)}
                    />
                  </>
                }
              />
            );
          }}
        />
      )}

      <ActionSheet
        open={menuFarm !== null}
        onOpenChange={(open) => !open && setMenuFarm(null)}
        title={menuFarm?.name}
        actions={menuActions}
      />

      <FarmFormSheet open={formOpen} onOpenChange={setFormOpen} farm={editFarm} />
    </Screen>
  );
}
