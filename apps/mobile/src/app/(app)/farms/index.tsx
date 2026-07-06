import { Pencil, Plus, Trash2, Warehouse } from 'lucide-react-native';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, FlatList, Pressable, View } from 'react-native';
import { Button, Icon } from '@/components/ui';
import { Screen } from '@/components/common/Screen';
import { ScreenHeader } from '@/components/common/ScreenHeader';
import { EmptyState, ListRowCard, ListSkeleton, StatusBadge } from '@/components/widgets';
import { TAB_BAR_CONTENT_INSET } from '@/lib/styles';
import { useCities } from '@/features/cities/hooks/useCities';
import { formatFarmLocation } from '@/features/cities/types/cityTaxonomyTypes';
import { FarmFormSheet } from '@/features/farms/components/FarmFormSheet';
import { useDeleteFarm, useFarms } from '@/features/farms/hooks/useFarms';
import type { Farm } from '@/features/farms/types/farmTypes';
import { useFarmStore } from '@/store/farmStore';

export default function FarmsScreen() {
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

  if (isLoading) return <ListSkeleton />;

  return (
    <Screen>
      <ScreenHeader
        title={t('title')}
        subtitle={t('description')}
        right={
          <Button
            size="sm"
            onPress={() => {
              setEditFarm(null);
              setFormOpen(true);
            }}
          >
            <Icon as={Plus} size={16} className="text-primary-foreground" />
            {t('new')}
          </Button>
        }
      />

      <FlatList
        data={farms}
        keyExtractor={(item) => item._id}
        contentContainerClassName="gap-3 px-4"
        contentContainerStyle={{ paddingBottom: TAB_BAR_CONTENT_INSET, flexGrow: 1 }}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <EmptyState
            icon={Warehouse}
            title={t('empty')}
            description={t('emptyDescription')}
            actionLabel={t('new')}
            onAction={() => {
              setEditFarm(null);
              setFormOpen(true);
            }}
          />
        }
        renderItem={({ item }) => {
          const isActive = item._id === activeFarmId || (!activeFarmId && farms[0]?._id === item._id);
          return (
            <View>
              <ListRowCard
                title={item.name}
                subtitle={formatFarmLocation(cityTaxonomy, item.cityId, item.districtId)}
                icon={Warehouse}
                iconTintClassName={isActive ? 'bg-primary/10' : 'bg-secondary'}
                onPress={() => setActiveFarm(item._id)}
                trailing={isActive ? <StatusBadge label={t('activeFarm')} tone="success" /> : undefined}
              />
              <View className="-mt-2 flex-row justify-end gap-1 px-2 pb-1">
                <Pressable
                  onPress={() => {
                    setEditFarm(item);
                    setFormOpen(true);
                  }}
                  hitSlop={8}
                  className="rounded-full p-2 active:bg-accent"
                >
                  <Icon as={Pencil} size={16} className="text-muted-foreground" />
                </Pressable>
                <Pressable
                  onPress={() => confirmDelete(item)}
                  hitSlop={8}
                  className="rounded-full p-2 active:bg-accent"
                >
                  <Icon as={Trash2} size={16} className="text-destructive" />
                </Pressable>
              </View>
            </View>
          );
        }}
      />

      <FarmFormSheet open={formOpen} onOpenChange={setFormOpen} farm={editFarm} />
    </Screen>
  );
}
