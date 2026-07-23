import { Pencil, Plus, Trash2, Warehouse } from 'lucide-react-native';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, FlatList, Pressable, View } from 'react-native';
import { Button, Icon } from '@/components/ui';
import { Screen } from '@/components/common/Screen';
import { ScreenHeader } from '@/components/common/ScreenHeader';
import { EmptyState, ListRow, ListRowSeparator, ListSkeleton, StatusBadge } from '@/components/widgets';
import { TAB_BAR_CONTENT_INSET } from '@/lib/styles';
import { useCities } from '@/features/cities/hooks/useCities';
import { formatFarmLocation } from '@/features/cities/types/cityTaxonomyTypes';
import { FarmFormSheet } from '../components/FarmFormSheet';
import { useDeleteFarm, useFarms } from '../hooks/useFarms';
import type { Farm } from '../types/farmTypes';
import { useFarmStore } from '@/store/farmStore';

export function FarmsContainer() {
  const { t } = useTranslation('farms');
  const { data: farms = [], isLoading } = useFarms();
  const { data: cityTaxonomy } = useCities();
  const deleteFarm = useDeleteFarm();
  const activeFarmId = useFarmStore((s) => s.activeFarmId);
  const setActiveFarm = useFarmStore((s) => s.setActiveFarm);
  const [formOpen, setFormOpen] = useState(false);
  const [editFarm, setEditFarm] = useState<Farm | null>(null);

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

  if (isLoading) return <ListSkeleton />;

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

      <FlatList
        data={farms}
        keyExtractor={(item) => item._id}
        contentContainerStyle={{ paddingBottom: TAB_BAR_CONTENT_INSET, flexGrow: 1 }}
        showsVerticalScrollIndicator={false}
        ItemSeparatorComponent={ListRowSeparator}
        ListEmptyComponent={
          <EmptyState
            icon={Warehouse}
            title={t('empty')}
            description={t('emptyDescription')}
            actionLabel={t('new')}
            onAction={openCreate}
          />
        }
        renderItem={({ item }) => {
          const isActive = item._id === activeFarmId || (!activeFarmId && farms[0]?._id === item._id);
          return (
            <ListRow
              title={item.name}
              subtitle={formatFarmLocation(cityTaxonomy, item.cityId, item.districtId)}
              icon={Warehouse}
              iconTintClassName={isActive ? 'bg-primary/10' : 'bg-secondary'}
              onPress={() => setActiveFarm(item._id)}
              trailing={
                <View className="flex-row items-center gap-1">
                  {isActive ? <StatusBadge label={t('activeFarm')} tone="success" /> : null}
                  <Pressable
                    onPress={() => {
                      setEditFarm(item);
                      setFormOpen(true);
                    }}
                    hitSlop={8}
                    className="h-9 w-9 items-center justify-center rounded-md active:bg-accent"
                  >
                    <Icon as={Pencil} size={16} className="text-muted-foreground" />
                  </Pressable>
                  <Pressable
                    onPress={() => confirmDelete(item)}
                    hitSlop={8}
                    className="h-9 w-9 items-center justify-center rounded-md active:bg-accent"
                  >
                    <Icon as={Trash2} size={16} className="text-destructive" />
                  </Pressable>
                </View>
              }
            />
          );
        }}
      />

      <FarmFormSheet open={formOpen} onOpenChange={setFormOpen} farm={editFarm} />
    </Screen>
  );
}
