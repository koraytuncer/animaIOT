import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FlatList, Modal, Pressable, View } from 'react-native';
import { Text } from '@/components/ui';
import { useThemeColors } from '@/lib/colors';
import { cn } from '@/lib/utils';
import { useCities } from '@/features/cities/hooks/useCities';
import { formatFarmLocation } from '@/features/cities/types/cityTaxonomyTypes';
import { useFarms } from '@/features/farms/hooks/useFarms';
import { useFarmStore } from '@/store/farmStore';
import { FarmFormSheet } from './FarmFormSheet';

/**
 * Aktif çiftlik değiştirici — web'deki sidebar FarmSwitcher'ın mobil karşılığı.
 * Aktif çiftlik farmStore'da tutulur; "Çiftlik Ekle" mevcut FarmFormSheet'i açar.
 */
export function FarmSwitcher() {
  const { t } = useTranslation('farms');
  const colors = useThemeColors();
  const { data: farms = [], isLoading } = useFarms();
  const { data: cityTaxonomy } = useCities();
  const activeFarmId = useFarmStore((s) => s.activeFarmId);
  const setActiveFarm = useFarmStore((s) => s.setActiveFarm);
  const [open, setOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);

  const activeFarm = farms.find((farm) => farm._id === activeFarmId) ?? farms[0];

  // Store'daki id silinmiş/başka çiftliği gösteriyorsa ilk çiftliğe düş (web ile aynı davranış).
  useEffect(() => {
    if (farms.length === 0) return;
    if (!farms.some((farm) => farm._id === activeFarmId)) {
      setActiveFarm(farms[0]._id);
    }
  }, [farms, activeFarmId, setActiveFarm]);

  const farmTitle = isLoading ? t('common:status.loading') : (activeFarm?.name ?? t('switcher.none'));
  const farmSubtitle = isLoading
    ? t('switcher.switchLoading')
    : activeFarm
      ? formatFarmLocation(cityTaxonomy, activeFarm.cityId, activeFarm.districtId)
      : t('switcher.addFirst');

  function selectFarm(farmId: string) {
    if (farmId !== activeFarmId) setActiveFarm(farmId);
    setOpen(false);
  }

  return (
    <>
      <Pressable
        onPress={() => setOpen(true)}
        className="flex-row items-center gap-3 rounded-xl border border-border bg-card p-3"
      >
        <View className="h-10 w-10 items-center justify-center rounded-lg bg-primary">
          <MaterialCommunityIcons name="warehouse" size={20} color={colors.primaryForeground} />
        </View>
        <View className="flex-1">
          <Text className="font-semibold text-foreground" numberOfLines={1}>
            {farmTitle}
          </Text>
          <Text className="text-xs text-muted-foreground" numberOfLines={1}>
            {farmSubtitle}
          </Text>
        </View>
        <Ionicons name="chevron-expand" size={18} color={colors.mutedForeground} />
      </Pressable>

      <Modal visible={open} transparent animationType="fade" statusBarTranslucent onRequestClose={() => setOpen(false)}>
        <View className="flex-1 justify-end">
          <Pressable className="absolute inset-0 bg-black/50" onPress={() => setOpen(false)} />

          <View className="max-h-[80%] rounded-t-2xl bg-card pb-8">
            <View className="items-center py-3">
              <View className="h-1 w-10 rounded-full bg-border" />
            </View>
            <Text className="px-5 pb-2 text-xs font-medium uppercase text-muted-foreground">
              {t('switcher.label')}
            </Text>
            <FlatList
              data={farms}
              keyExtractor={(item) => item._id}
              renderItem={({ item }) => {
                const active = item._id === activeFarm?._id;
                return (
                  <Pressable
                    onPress={() => selectFarm(item._id)}
                    className={cn('flex-row items-center gap-3 px-5 py-3.5', active && 'bg-accent')}
                  >
                    <View className="h-9 w-9 items-center justify-center rounded-lg border border-border">
                      <MaterialCommunityIcons name="warehouse" size={18} color={colors.foreground} />
                    </View>
                    <View className="flex-1">
                      <Text className="text-base font-medium text-foreground" numberOfLines={1}>
                        {item.name}
                      </Text>
                      <Text className="text-xs text-muted-foreground" numberOfLines={1}>
                        {formatFarmLocation(cityTaxonomy, item.cityId, item.districtId)}
                      </Text>
                    </View>
                    {active && <Ionicons name="checkmark" size={18} color={colors.primary} />}
                  </Pressable>
                );
              }}
              ListFooterComponent={
                <Pressable
                  onPress={() => {
                    setOpen(false);
                    setCreateOpen(true);
                  }}
                  className="mt-1 flex-row items-center gap-3 border-t border-border px-5 py-3.5"
                >
                  <View className="h-9 w-9 items-center justify-center rounded-lg border border-dashed border-border">
                    <Ionicons name="add" size={20} color={colors.mutedForeground} />
                  </View>
                  <Text className="text-base font-medium text-muted-foreground">{t('switcher.add')}</Text>
                </Pressable>
              }
            />
          </View>
        </View>
      </Modal>

      <FarmFormSheet open={createOpen} onOpenChange={setCreateOpen} farm={null} />
    </>
  );
}
