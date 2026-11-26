import {
  Badge,
  Button,
  CheckCircleIcon,
  Item,
  Menu,
  PencilIcon,
  PlusIcon,
  TrashIcon,
} from 'panelui-native';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FlatList, RefreshControl } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useCSSVariable } from 'uniwind';
import { useConfirm } from '@/components/ConfirmDialog';
import { Page } from '@/components/Page';
import { EmptyView, ErrorView, ListSkeleton } from '@/components/StateViews';
import { useCities } from '@/features/cities/hooks/useCities';
import { formatFarmLocation } from '@/features/cities/types/cityTaxonomyTypes';
import { FarmIcon } from '@/lib/icons';
import { useFarmStore } from '@/store/farmStore';
import { FarmFormSheet } from '../components/FarmFormSheet';
import { useActiveFarmId } from '../hooks/useActiveFarmId';
import { useDeleteFarm, useFarms } from '../hooks/useFarms';
import type { Farm } from '../types/farmTypes';

export function FarmsContainer() {
  const { t } = useTranslation('farms');
  const insets = useSafeAreaInsets();
  const [foreground, muted, destructive] = useCSSVariable([
    '--color-popover-foreground',
    '--color-muted-foreground',
    '--color-destructive',
  ]) as (string | undefined)[];
  const { data: farms, isPending, isError, refetch, isRefetching } = useFarms();
  const { data: cityTaxonomy } = useCities();
  const deleteFarm = useDeleteFarm();
  const activeFarmId = useActiveFarmId();
  const setActiveFarm = useFarmStore((s) => s.setActiveFarm);
  const { confirm, dialog } = useConfirm();
  const [formOpen, setFormOpen] = useState(false);
  const [editFarm, setEditFarm] = useState<Farm | null>(null);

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

  return (
    <>
      <Page
        title={t('title')}
        description={farms?.length ? t('description') : undefined}
        actions={
          <Button size="icon" variant="ghost" onPress={openCreate} accessibilityLabel={t('new')}>
            <PlusIcon size={22} />
          </Button>
        }
      >
        <FlatList
          data={showError || isPending ? [] : (farms ?? [])}
          keyExtractor={(item) => item._id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ flexGrow: 1, gap: 8, paddingHorizontal: 16, paddingBottom: insets.bottom + 32 }}
          refreshControl={
            <RefreshControl refreshing={isRefetching} onRefresh={() => void refetch()} tintColor={muted} />
          }
          ListEmptyComponent={
            isPending ? (
              <ListSkeleton />
            ) : showError ? (
              <ErrorView onRetry={() => void refetch()} retrying={isRefetching} />
            ) : (
              <EmptyView
                icon={<FarmIcon tone="muted-foreground" />}
                title={t('empty')}
                description={t('emptyDescription')}
                actionLabel={t('new')}
                onAction={openCreate}
              />
            )
          }
          renderItem={({ item }) => {
            const isActive = item._id === activeFarmId;
            return (
              // Satır dokunuşu aksiyon menüsünü açar (aktif yap / düzenle / sil).
              <Menu>
                <Menu.Trigger>
                  <Item
                    variant="outline"
                    accessibilityState={{ selected: isActive }}
                    accessibilityHint={t('common:actions.more')}
                  >
                    <Item.Media variant="icon">
                      <FarmIcon />
                    </Item.Media>
                    <Item.Content>
                      <Item.Title numberOfLines={1}>{item.name}</Item.Title>
                      <Item.Description numberOfLines={1}>
                        {formatFarmLocation(cityTaxonomy, item.cityId, item.districtId)}
                      </Item.Description>
                    </Item.Content>
                    {isActive ? (
                      <Item.Actions>
                        <Badge variant="success">{t('activeFarm')}</Badge>
                      </Item.Actions>
                    ) : null}
                  </Item>
                </Menu.Trigger>
                <Menu.Content align="end" width={240}>
                  {!isActive ? (
                    <Menu.Item
                      icon={<CheckCircleIcon size={16} color={foreground} />}
                      onSelect={() => setActiveFarm(item._id)}
                    >
                      {t('setActive')}
                    </Menu.Item>
                  ) : null}
                  <Menu.Item icon={<PencilIcon size={16} color={foreground} />} onSelect={() => openEdit(item)}>
                    {t('common:actions.edit')}
                  </Menu.Item>
                  <Menu.Separator />
                  <Menu.Item
                    variant="destructive"
                    icon={<TrashIcon size={16} color={destructive} />}
                    onSelect={() => confirmDelete(item)}
                  >
                    {t('common:actions.delete')}
                  </Menu.Item>
                </Menu.Content>
              </Menu>
            );
          }}
        />
      </Page>

      <FarmFormSheet open={formOpen} onOpenChange={setFormOpen} farm={editFarm} />
      {dialog}
    </>
  );
}
