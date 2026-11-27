import { BottomSheet } from 'panelui-native';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useCities } from '@/features/cities/hooks/useCities';
import { formatFarmLocation } from '@/features/cities/types/cityTaxonomyTypes';
import { useFarms } from '@/features/farms/hooks/useFarms';
import { useFarmStore } from '@/store/farmStore';
import { Row, Section, StatusText } from '@/ui';
import { FarmFormSheet } from './FarmFormSheet';

/**
 * Aktif çiftlik seçici — gruplu satır tetikleyici + alttan açılan sayfada çiftlik satırları.
 * "Çiftlik ekle" seçim sheet'ini kapatıp form sheet'ini açar (ikisi de portal'da; sıra sorunu yok).
 */
export function FarmSwitcher() {
  const { t } = useTranslation('farms');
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
      <Section>
        <Row
          title={farmTitle}
          subtitle={farmSubtitle}
          chevron
          onPress={() => setOpen(true)}
          accessibilityHint={t('setActive')}
        />
      </Section>

      <BottomSheet open={open} onOpenChange={setOpen}>
        <BottomSheet.Content>
          <BottomSheet.Header title={t('switcher.label')} />
          <BottomSheet.Body contentContainerStyle={{ gap: 16 }}>
            <Section tone="sunken">
              {farms.map((farm) => {
                const active = farm._id === activeFarm?._id;
                return (
                  <Row
                    key={farm._id}
                    title={farm.name}
                    subtitle={formatFarmLocation(cityTaxonomy, farm.cityId, farm.districtId)}
                    selected={active}
                    trailing={active ? <StatusText tone="primary">{t('activeFarm')}</StatusText> : undefined}
                    onPress={() => selectFarm(farm._id)}
                  />
                );
              })}
            </Section>
            <Section tone="sunken">
              <Row
                title={t('switcher.add')}
                tone="primary"
                onPress={() => {
                  setOpen(false);
                  setCreateOpen(true);
                }}
              />
            </Section>
          </BottomSheet.Body>
        </BottomSheet.Content>
      </BottomSheet>

      <FarmFormSheet open={createOpen} onOpenChange={setCreateOpen} farm={null} />
    </>
  );
}
