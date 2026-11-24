import { Check, ChevronDown, Plus, Warehouse } from 'lucide-react-native';
import { Fragment, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';
import { Icon, Text } from '@/components/ui';
import { AppBottomSheet } from '@/components/widgets';
import { useCities } from '@/features/cities/hooks/useCities';
import { formatFarmLocation } from '@/features/cities/types/cityTaxonomyTypes';
import { useFarms } from '@/features/farms/hooks/useFarms';
import { useFarmStore } from '@/store/farmStore';
import { FarmFormSheet } from './FarmFormSheet';

interface FarmSwitcherProps {
  /** 'card' = tam genişlik yüzey satırı (varsayılan); 'inline' = kart içine gömülü kompakt tetikleyici. */
  variant?: 'card' | 'inline';
}

export function FarmSwitcher({ variant = 'card' }: FarmSwitcherProps) {
  const { t } = useTranslation('farms');
  const { data: farms = [], isLoading } = useFarms();
  const { data: cityTaxonomy } = useCities();
  const activeFarmId = useFarmStore((s) => s.activeFarmId);
  const setActiveFarm = useFarmStore((s) => s.setActiveFarm);
  const [open, setOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  // "Yeni çiftlik" formu, seçim sheet'i tamamen kapandıktan sonra açılır (iOS iki Modal'ı aynı anda sunamaz).
  const openCreateAfterClose = useRef(false);

  const activeFarm = farms.find((farm) => farm._id === activeFarmId) ?? farms[0];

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
      {variant === 'inline' ? (
        // Kart içine gömülü kompakt tetikleyici (ör. hava durumu kartının başlığı).
        <Pressable
          onPress={() => setOpen(true)}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={`${t('switcher.label')}: ${farmTitle}`}
          className="flex-row items-center gap-2 active:opacity-70"
        >
          <Icon as={Warehouse} size={16} className="text-muted-foreground" />
          <Text className="text-sm font-semibold text-foreground" numberOfLines={1}>
            {farmTitle}
          </Text>
          <Text className="flex-1 text-xs text-muted-foreground" numberOfLines={1}>
            {farmSubtitle}
          </Text>
          <Icon as={ChevronDown} size={16} className="text-muted-foreground" />
        </Pressable>
      ) : (
        <Pressable
          onPress={() => setOpen(true)}
          accessibilityRole="button"
          accessibilityLabel={`${t('switcher.label')}: ${farmTitle}`}
          className="flex-row items-center gap-3 rounded-lg bg-secondary px-4 py-3 active:opacity-70"
        >
          <View className="h-10 w-10 items-center justify-center rounded-md bg-primary">
            <Icon as={Warehouse} size={20} className="text-primary-foreground" />
          </View>
          <View className="flex-1">
            <Text className="font-semibold text-foreground" numberOfLines={1}>
              {farmTitle}
            </Text>
            <Text className="text-xs text-muted-foreground" numberOfLines={1}>
              {farmSubtitle}
            </Text>
          </View>
          <Icon as={ChevronDown} size={18} className="text-muted-foreground" />
        </Pressable>
      )}

      <AppBottomSheet
        open={open}
        onOpenChange={setOpen}
        title={t('switcher.label')}
        snapPoints={['70%']}
        onClosed={() => {
          if (!openCreateAfterClose.current) return;
          openCreateAfterClose.current = false;
          setCreateOpen(true);
        }}
      >
        <View className="gap-3">
          <View className="overflow-hidden rounded-lg bg-secondary">
            {farms.map((item, index) => {
              const active = item._id === activeFarm?._id;
              return (
                <Fragment key={item._id}>
                  {index > 0 ? <View className="ml-[68px] h-hairline bg-border" /> : null}
                  <Pressable
                    onPress={() => selectFarm(item._id)}
                    accessibilityRole="button"
                    accessibilityLabel={item.name}
                    accessibilityState={{ selected: active }}
                    className="flex-row items-center gap-3 px-4 py-3 active:opacity-60"
                  >
                    <View className="h-10 w-10 items-center justify-center rounded-md bg-background">
                      <Icon as={Warehouse} size={18} className="text-foreground" />
                    </View>
                    <View className="flex-1">
                      <Text className="text-base font-medium text-foreground" numberOfLines={1}>
                        {item.name}
                      </Text>
                      <Text className="text-xs text-muted-foreground" numberOfLines={1}>
                        {formatFarmLocation(cityTaxonomy, item.cityId, item.districtId)}
                      </Text>
                    </View>
                    {active ? <Icon as={Check} size={18} className="text-foreground" /> : null}
                  </Pressable>
                </Fragment>
              );
            })}
          </View>

          <Pressable
            onPress={() => {
              openCreateAfterClose.current = true;
              setOpen(false);
            }}
            accessibilityRole="button"
            accessibilityLabel={t('switcher.add')}
            className="flex-row items-center gap-3 rounded-lg bg-secondary px-4 py-3 active:opacity-60"
          >
            <View className="h-10 w-10 items-center justify-center rounded-md bg-background">
              <Icon as={Plus} size={20} className="text-foreground" />
            </View>
            <Text className="text-base font-medium text-foreground">{t('switcher.add')}</Text>
          </Pressable>
        </View>
      </AppBottomSheet>

      <FarmFormSheet open={createOpen} onOpenChange={setCreateOpen} farm={null} />
    </>
  );
}
