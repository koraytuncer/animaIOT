import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, FlatList, Pressable, View } from 'react-native';
import { Button, Card, Text } from '@/components/ui';
import { Screen } from '@/components/common/Screen';
import { ScreenHeader } from '@/components/common/ScreenHeader';
import { useThemeColors } from '@/lib/colors';
import { useCities } from '@/features/cities/hooks/useCities';
import { formatFarmLocation } from '@/features/cities/types/cityTaxonomyTypes';
import { useDeleteFarm, useFarms } from '@/features/farms/hooks/useFarms';
import type { Farm } from '@/features/farms/types/farmTypes';
import { useFarmStore } from '@/store/farmStore';
import { FarmFormSheet } from '@/features/farms/components/FarmFormSheet';

export default function FarmsScreen() {
  const { t } = useTranslation('farms');
  const colors = useThemeColors();
  const { data: farms = [], isLoading } = useFarms();
  const { data: cityTaxonomy } = useCities();
  const deleteFarm = useDeleteFarm();
  const activeFarmId = useFarmStore((s) => s.activeFarmId);
  const setActiveFarm = useFarmStore((s) => s.setActiveFarm);
  const [formOpen, setFormOpen] = useState(false);
  const [editFarm, setEditFarm] = useState<Farm | null>(null);

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-background">
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <Screen>
      <ScreenHeader
        title={t('title')}
        right={
          <Button
            size="sm"
            onPress={() => {
              setEditFarm(null);
              setFormOpen(true);
            }}
          >
            <Ionicons name="add" size={18} color={colors.primaryForeground} />
            <Text className="text-sm font-medium text-primary-foreground">{t('new')}</Text>
          </Button>
        }
      />

      <FlatList
        data={farms}
        keyExtractor={(item) => item._id}
        contentContainerClassName="px-4 pb-4 gap-3"
        ListEmptyComponent={<Text className="mt-8 text-center text-muted-foreground">{t('empty')}</Text>}
        renderItem={({ item }) => {
          const isActive = item._id === activeFarmId || (!activeFarmId && farms[0]?._id === item._id);
          return (
            <Pressable onPress={() => setActiveFarm(item._id)}>
              <Card className={isActive ? 'border-primary' : undefined}>
                <View className="flex-row items-center justify-between">
                  <View className="flex-1 gap-1">
                    <View className="flex-row items-center gap-2">
                      <Text className="text-base font-semibold text-foreground">{item.name}</Text>
                      {isActive && <Ionicons name="checkmark-circle" size={16} color={colors.primary} />}
                    </View>
                    <Text className="text-xs text-muted-foreground">
                      {formatFarmLocation(cityTaxonomy, item.cityId, item.districtId)}
                    </Text>
                  </View>
                  <View className="flex-row gap-2">
                    <Pressable
                      onPress={() => {
                        setEditFarm(item);
                        setFormOpen(true);
                      }}
                      className="p-2"
                    >
                      <Ionicons name="pencil" size={18} color={colors.mutedForeground} />
                    </Pressable>
                    <Pressable onPress={() => deleteFarm.mutate(item._id)} className="p-2">
                      <Ionicons name="trash" size={18} color={colors.destructive} />
                    </Pressable>
                  </View>
                </View>
              </Card>
            </Pressable>
          );
        }}
      />

      <FarmFormSheet open={formOpen} onOpenChange={setFormOpen} farm={editFarm} />
    </Screen>
  );
}
