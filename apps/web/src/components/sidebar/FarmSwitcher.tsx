import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Check, ChevronsUpDown, Plus, Warehouse } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '@/components/ui/sidebar';
import { useQueryClient } from '@tanstack/react-query';
import { prefetchAnimals } from '@/features/animals/hooks/useAnimals';
import { prefetchDevices } from '@/features/devices/hooks/useDevices';
import { useFarms, useCreateFarm } from '@/features/farms/hooks/useFarms';
import { useCities } from '@/features/cities/hooks/useCities';
import { formatFarmLocation } from '@/features/cities/types/cityTaxonomyTypes';
import { FarmFormDialog } from '@/features/farms/components/FarmFormDialog';
import type { FarmFormValues } from '@/features/farms/schemas/farmSchema';
import { usePersistHydrated } from '@/hooks/usePersistHydrated';
import { useFarmStore } from '@/store/farmStore';

/**
 * Sidebar üstündeki çiftlik değiştirici.
 * Aktif çiftlik farmStore'da tutulur; "Çiftlik Ekle" mevcut FarmFormDialog'u açar.
 */
export function FarmSwitcher() {
  const { t } = useTranslation('farms');
  const queryClient = useQueryClient();
  const { isMobile } = useSidebar();
  const hydrated = usePersistHydrated();
  const { data: farms = [], isLoading: farmsLoading } = useFarms();
  const { data: cityTaxonomy } = useCities();
  const createFarm = useCreateFarm();
  const activeFarmId = useFarmStore((s) => s.activeFarmId);
  const setActiveFarm = useFarmStore((s) => s.setActiveFarm);
  const startFarmSwitch = useFarmStore((s) => s.startFarmSwitch);
  const [createOpen, setCreateOpen] = useState(false);

  const activeFarm = farms.find((farm) => farm._id === activeFarmId) ?? farms[0];
  const switcherLoading = !hydrated || farmsLoading;
  const farmTitle = switcherLoading
    ? t('common:status.loading')
    : (activeFarm?.name ?? t('switcher.none'));
  const farmSubtitle = switcherLoading
    ? t('switcher.loading')
    : activeFarm
      ? formatFarmLocation(
          cityTaxonomy,
          activeFarm.cityId,
          activeFarm.districtId,
        )
      : t('switcher.addFirst');

  // Store'daki id silinmiş/başka kullanıcıya ait bir çiftliği gösteriyorsa ilk çiftliğe düş.
  useEffect(() => {
    if (farms.length === 0) return;
    if (!farms.some((farm) => farm._id === activeFarmId)) {
      setActiveFarm(farms[0]._id);
    }
  }, [farms, activeFarmId, setActiveFarm]);

  function selectFarm(farmId: string) {
    if (farmId === activeFarmId) return;
    startFarmSwitch();
    void prefetchAnimals(queryClient, farmId);
    void prefetchDevices(queryClient, farmId);
    setActiveFarm(farmId);
  }

  function handleCreate(values: FarmFormValues) {
    createFarm.mutate(values, {
      onSuccess: (farm) => {
        setCreateOpen(false);
        if (farm?._id) setActiveFarm(farm._id);
      },
    });
  }

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton
              size="lg"
              className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
            >
              <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                <Warehouse className="size-4" />
              </div>
              <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-medium">{farmTitle}</span>
                <span className="truncate text-xs">{farmSubtitle}</span>
              </div>
              <ChevronsUpDown className="ml-auto" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-lg"
            align="start"
            side={isMobile ? 'bottom' : 'right'}
            sideOffset={4}
          >
            <DropdownMenuLabel className="text-xs text-muted-foreground">
              {t('switcher.label')}
            </DropdownMenuLabel>
            {farms.map((farm) => (
              <DropdownMenuItem
                key={farm._id}
                onClick={() => selectFarm(farm._id)}
                className="gap-2 p-2"
              >
                <div className="flex size-6 items-center justify-center rounded-md border">
                  <Warehouse className="size-3.5 shrink-0" />
                </div>
                {farm.name}
                {farm._id === activeFarm?._id && <Check className="ml-auto size-4" />}
              </DropdownMenuItem>
            ))}
            {farms.length > 0 && <DropdownMenuSeparator />}
            <DropdownMenuItem className="gap-2 p-2" onClick={() => setCreateOpen(true)}>
              <div className="flex size-6 items-center justify-center rounded-md border bg-transparent">
                <Plus className="size-4" />
              </div>
              <div className="font-medium text-muted-foreground">{t('switcher.add')}</div>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <FarmFormDialog
          open={createOpen}
          onOpenChange={setCreateOpen}
          showTrigger={false}
          loading={createFarm.isPending}
          onCreate={handleCreate}
          onUpdate={() => undefined}
        />
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
