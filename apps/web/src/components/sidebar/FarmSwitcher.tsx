import { useEffect, useState } from 'react';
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
import { useFarms, useCreateFarm } from '@/features/farms/hooks/useFarms';
import { FarmFormDialog } from '@/features/farms/components/FarmFormDialog';
import type { FarmFormValues } from '@/features/farms/schemas/farmSchema';
import { useFarmStore } from '@/store/farmStore';

/**
 * Sidebar üstündeki çiftlik değiştirici.
 * Aktif çiftlik farmStore'da tutulur; "Çiftlik Ekle" mevcut FarmFormDialog'u açar.
 */
export function FarmSwitcher() {
  const { isMobile } = useSidebar();
  const { data: farms = [] } = useFarms();
  const createFarm = useCreateFarm();
  const activeFarmId = useFarmStore((s) => s.activeFarmId);
  const setActiveFarm = useFarmStore((s) => s.setActiveFarm);
  const [createOpen, setCreateOpen] = useState(false);

  const activeFarm = farms.find((farm) => farm._id === activeFarmId) ?? farms[0];

  // Store'daki id silinmiş/başka kullanıcıya ait bir çiftliği gösteriyorsa ilk çiftliğe düş.
  useEffect(() => {
    if (farms.length === 0) return;
    if (!farms.some((farm) => farm._id === activeFarmId)) {
      setActiveFarm(farms[0]._id);
    }
  }, [farms, activeFarmId, setActiveFarm]);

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
                <span className="truncate font-medium">
                  {activeFarm ? activeFarm.name : 'Çiftlik seçilmedi'}
                </span>
                <span className="truncate text-xs">
                  {activeFarm?.city ?? 'Önce bir çiftlik ekleyin'}
                </span>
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
              Çiftlikler
            </DropdownMenuLabel>
            {farms.map((farm) => (
              <DropdownMenuItem
                key={farm._id}
                onClick={() => setActiveFarm(farm._id)}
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
              <div className="font-medium text-muted-foreground">Çiftlik Ekle</div>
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
