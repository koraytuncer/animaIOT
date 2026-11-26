import { BottomSheet, CheckIcon, ChevronsUpDownIcon, Item, PlusIcon } from 'panelui-native';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useCSSVariable } from 'uniwind';
import { useCities } from '@/features/cities/hooks/useCities';
import { formatFarmLocation } from '@/features/cities/types/cityTaxonomyTypes';
import { useFarms } from '@/features/farms/hooks/useFarms';
import { FarmIcon } from '@/lib/icons';
import { useFarmStore } from '@/store/farmStore';
import { FarmFormSheet } from './FarmFormSheet';

/**
 * Aktif çiftlik seçici — PanelUI `Item` tetikleyici + `BottomSheet` içinde çiftlik satırları.
 * "Çiftlik ekle" seçim sheet'ini kapatıp form sheet'ini açar (ikisi de portal'da; sıra sorunu yok).
 */
export function FarmSwitcher() {
  const { t } = useTranslation('farms');
  const [foreground, muted] = useCSSVariable(['--color-foreground', '--color-muted-foreground']) as (
    | string
    | undefined
  )[];
  const { data: farms = [], isLoading } = useFarms();
  const { data: cityTaxonomy } = useCities();
  const activeFarmId = useFarmStore((s) => s.activeFarmId);
  const setActiveFarm = useFarmStore((s) => s.setActiveFarm);
  const [open, setOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);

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
      <Item variant="outline" onPress={() => setOpen(true)} accessibilityLabel={`${t('switcher.label')}: ${farmTitle}`}>
        <Item.Media variant="icon">
          <FarmIcon />
        </Item.Media>
        <Item.Content>
          <Item.Title numberOfLines={1}>{farmTitle}</Item.Title>
          <Item.Description numberOfLines={1}>{farmSubtitle}</Item.Description>
        </Item.Content>
        <Item.Actions>
          <ChevronsUpDownIcon size={18} color={muted} />
        </Item.Actions>
      </Item>

      <BottomSheet open={open} onOpenChange={setOpen}>
        <BottomSheet.Content>
          <BottomSheet.Header title={t('switcher.label')} />
          <BottomSheet.Body>
            <Item.Group>
              {farms.map((farm) => {
                const active = farm._id === activeFarm?._id;
                return (
                  <Item
                    key={farm._id}
                    onPress={() => selectFarm(farm._id)}
                    accessibilityState={{ selected: active }}
                  >
                    <Item.Media variant="icon">
                      <FarmIcon />
                    </Item.Media>
                    <Item.Content>
                      <Item.Title numberOfLines={1}>{farm.name}</Item.Title>
                      <Item.Description numberOfLines={1}>
                        {formatFarmLocation(cityTaxonomy, farm.cityId, farm.districtId)}
                      </Item.Description>
                    </Item.Content>
                    {active ? (
                      <Item.Actions>
                        <CheckIcon size={18} color={foreground} />
                      </Item.Actions>
                    ) : null}
                  </Item>
                );
              })}
              <Item.Separator />
              <Item
                onPress={() => {
                  setOpen(false);
                  setCreateOpen(true);
                }}
              >
                <Item.Media variant="icon">
                  <PlusIcon size={18} color={foreground} />
                </Item.Media>
                <Item.Content>
                  <Item.Title>{t('switcher.add')}</Item.Title>
                </Item.Content>
              </Item>
            </Item.Group>
          </BottomSheet.Body>
        </BottomSheet.Content>
      </BottomSheet>

      <FarmFormSheet open={createOpen} onOpenChange={setCreateOpen} farm={null} />
    </>
  );
}
