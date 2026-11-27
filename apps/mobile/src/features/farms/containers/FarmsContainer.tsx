import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FlatList, RefreshControl } from 'react-native';
import { useConfirm } from '@/components/ConfirmDialog';
import { EmptyView, ErrorView, ListSkeleton } from '@/components/StateViews';
import { useCities } from '@/features/cities/hooks/useCities';
import { formatFarmLocation } from '@/features/cities/types/cityTaxonomyTypes';
import { useFarmStore } from '@/store/farmStore';
import {
  ActionSheet,
  GroupedItem,
  HeaderButton,
  Row,
  ScreenHeader,
  StatusText,
  useColors,
  useScreenScroll,
  type SheetAction,
} from '@/ui';
import { FarmFormSheet } from '../components/FarmFormSheet';
import { useActiveFarmId } from '../hooks/useActiveFarmId';
import { useDeleteFarm, useFarms } from '../hooks/useFarms';
import type { Farm } from '../types/farmTypes';

/** Çiftlik listesi — satıra dokununca işlemler alttan açılır (aktif yap / düzenle / sil). */
export function FarmsContainer() {
  const { t } = useTranslation('farms');
  const colors = useColors();
  const scroll = useScreenScroll(0);
  const { data: farms, isPending, isError, refetch, isRefetching } = useFarms();
  const { data: cityTaxonomy } = useCities();
  const deleteFarm = useDeleteFarm();
  const activeFarmId = useActiveFarmId();
  const setActiveFarm = useFarmStore((s) => s.setActiveFarm);
  const { confirm, dialog } = useConfirm();
  const [formOpen, setFormOpen] = useState(false);
  const [editFarm, setEditFarm] = useState<Farm | null>(null);
  // Kapanış animasyonu boyunca başlık/işlemler yerinde kalsın diye seçim kapanışta silinmez.
  const [selected, setSelected] = useState<Farm | null>(null);
  const [actionsOpen, setActionsOpen] = useState(false);

  function openCreate() {
    setEditFarm(null);
    setFormOpen(true);
  }

  function openEdit(farm: Farm) {
    setEditFarm(farm);
    setFormOpen(true);
  }

  function confirmDelete(farm: Farm) {
    confirm({
      title: t('deleteTitle'),
      description: t('deleteDescription'),
      confirmLabel: t('common:actions.delete'),
      destructive: true,
      onConfirm: () => deleteFarm.mutate(farm._id),
    });
  }

  const showError = isError && !farms;
  const rows = showError || isPending ? [] : (farms ?? []);

  const actions: SheetAction[] = selected
    ? [
        ...(selected._id !== activeFarmId
          ? [{ label: t('setActive'), onPress: () => setActiveFarm(selected._id) }]
          : []),
        { label: t('common:actions.edit'), onPress: () => openEdit(selected) },
        { label: t('common:actions.delete'), destructive: true, onPress: () => confirmDelete(selected) },
      ]
    : [];

  return (
    <>
      <ScreenHeader
        large
        title={t('title')}
        right={<HeaderButton label={t('common:actions.add')} onPress={openCreate} />}
      />
      <FlatList
        {...scroll}
        data={rows}
        keyExtractor={(item) => item._id}
        refreshControl={
          <RefreshControl refreshing={isRefetching} onRefresh={() => void refetch()} tintColor={colors.muted} />
        }
        ListEmptyComponent={
          isPending ? (
            <ListSkeleton />
          ) : showError ? (
            <ErrorView onRetry={() => void refetch()} retrying={isRefetching} />
          ) : (
            <EmptyView
              title={t('empty')}
              description={t('emptyDescription')}
              actionLabel={t('new')}
              onAction={openCreate}
            />
          )
        }
        renderItem={({ item, index }) => {
          const isActive = item._id === activeFarmId;
          return (
            <GroupedItem index={index} count={rows.length}>
              <Row
                title={item.name}
                subtitle={formatFarmLocation(cityTaxonomy, item.cityId, item.districtId)}
                selected={isActive}
                trailing={isActive ? <StatusText tone="primary">{t('activeFarm')}</StatusText> : undefined}
                accessibilityHint={t('common:actions.more')}
                onPress={() => {
                  setSelected(item);
                  setActionsOpen(true);
                }}
              />
            </GroupedItem>
          );
        }}
      />

      <ActionSheet
        open={actionsOpen}
        onOpenChange={setActionsOpen}
        title={selected?.name ?? ''}
        actions={actions}
      />
      <FarmFormSheet open={formOpen} onOpenChange={setFormOpen} farm={editFarm} />
      {dialog}
    </>
  );
}
