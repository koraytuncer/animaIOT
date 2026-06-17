import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Loader2 } from 'lucide-react';
import { useIsFetching } from '@tanstack/react-query';
import { animalsQueryKey } from '@/features/animals/hooks/useAnimals';
import { devicesQueryKey } from '@/features/devices/hooks/useDevices';
import { useFarms } from '@/features/farms/hooks/useFarms';
import { useActiveFarmScope } from '@/hooks/useActiveFarmScope';
import { useFarmStore } from '@/store/farmStore';

const MIN_SWITCH_MS = 1_000;
const MAX_SWITCH_MS = 8_000;

/** Çiftlik değişiminde tüm uygulama üzerinde (sidebar + header dahil) loading katmanı. */
export function FarmSwitchOverlay() {
  const { t } = useTranslation('farms');
  const isFarmSwitching = useFarmStore((s) => s.isFarmSwitching);
  const farmSwitchStartedAt = useFarmStore((s) => s.farmSwitchStartedAt);
  const finishFarmSwitch = useFarmStore((s) => s.finishFarmSwitch);
  const { farmId } = useActiveFarmScope();
  const { data: farms = [] } = useFarms();

  const animalsFetching =
    useIsFetching({ queryKey: animalsQueryKey(farmId), exact: true }) > 0;
  const devicesFetching =
    useIsFetching({ queryKey: devicesQueryKey(farmId), exact: true }) > 0;

  const activeFarm = farms.find((farm) => farm._id === farmId);

  useEffect(() => {
    if (!isFarmSwitching || farmSwitchStartedAt === null) return;

    const timer = setInterval(() => {
      const elapsed = Date.now() - farmSwitchStartedAt;
      const dataReady = !animalsFetching && !devicesFetching;

      if (elapsed >= MAX_SWITCH_MS || (dataReady && elapsed >= MIN_SWITCH_MS)) {
        finishFarmSwitch();
      }
    }, 100);

    return () => clearInterval(timer);
  }, [
    isFarmSwitching,
    farmSwitchStartedAt,
    animalsFetching,
    devicesFetching,
    finishFarmSwitch,
  ]);

  if (!isFarmSwitching) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-3 bg-background/90 backdrop-blur-sm"
      aria-busy="true"
      aria-live="polite"
    >
      <Loader2 className="size-10 animate-spin text-primary" />
      <div className="text-center">
        <p className="text-base font-medium">{t('switcher.switchLoading')}</p>
        <p className="text-sm text-muted-foreground">
          {activeFarm ? activeFarm.name : t('switcher.switchPreparing')}
        </p>
      </div>
    </div>
  );
}
