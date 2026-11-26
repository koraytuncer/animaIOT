import { Badge, Button, Item, Menu, PlusIcon, TrashIcon } from 'panelui-native';
import type { ComponentProps } from 'react';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FlatList, RefreshControl } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useCSSVariable } from 'uniwind';
import { useConfirm } from '@/components/ConfirmDialog';
import { Page } from '@/components/Page';
import { EmptyView, ErrorView, ListSkeleton } from '@/components/StateViews';
import { useAnimals } from '@/features/animals/hooks/useAnimals';
import { useActiveFarmId } from '@/features/farms/hooks/useActiveFarmId';
import { AssignmentIcon, DeviceIcon, UnassignIcon } from '@/lib/icons';
import { AssignDeviceSheet } from '../components/AssignDeviceSheet';
import { DeviceFormSheet } from '../components/DeviceFormSheet';
import { useActiveAssignments, useDeleteDevice, useDevices, useEndAssignment } from '../hooks/useDevices';
import type { Device } from '../types/deviceTypes';

type BadgeVariant = NonNullable<ComponentProps<typeof Badge>['variant']>;

const STATUS_BADGE: Record<string, BadgeVariant> = {
  online: 'success',
  offline: 'destructive',
  unknown: 'secondary',
};

export function DevicesContainer() {
  const { t } = useTranslation('devices');
  const insets = useSafeAreaInsets();
  const [muted, destructive] = useCSSVariable(['--color-muted-foreground', '--color-destructive']) as (
    | string
    | undefined
  )[];
  const farmId = useActiveFarmId();
  const { data: devices, isPending, isError, refetch, isRefetching } = useDevices(farmId, { enabled: !!farmId });
  const { data: animals = [] } = useAnimals(farmId, { enabled: !!farmId });
  const assignmentsQuery = useActiveAssignments();
  const activeAssignments = assignmentsQuery.data;
  const deleteDevice = useDeleteDevice();
  const endAssignment = useEndAssignment();
  const { confirm, dialog } = useConfirm();
  const [formOpen, setFormOpen] = useState(false);
  const [assignDeviceId, setAssignDeviceId] = useState<string | null>(null);

  const assignmentMap = useMemo(() => {
    const animalById = new Map(animals.map((animal) => [animal._id, animal]));
    const map = new Map<string, { assignmentId: string; animalLabel: string }>();
    for (const a of activeAssignments ?? []) {
      const animal = animalById.get(a.animalId);
      const label = animal ? `${animal.earTag}${animal.name ? ` - ${animal.name}` : ''}` : '—';
      map.set(a.deviceId, { assignmentId: a._id, animalLabel: label });
    }
    return map;
  }, [activeAssignments, animals]);

  function confirmDelete(device: Device) {
    confirm({
      title: t('deleteTitle'),
      description: t('deleteDescription'),
      confirmLabel: t('common:actions.delete'),
      destructive: true,
      onConfirm: () => deleteDevice.mutate(device._id),
    });
  }

  function confirmUnassign(assignmentId: string) {
    confirm({
      title: t('unassignTitle'),
      description: t('unassignDescription'),
      confirmLabel: t('common:actions.unassign'),
      destructive: true,
      onConfirm: () => endAssignment.mutate(assignmentId),
    });
  }

  function refreshAll() {
    void refetch();
    void assignmentsQuery.refetch();
  }

  const loading = isPending && !!farmId;
  const showError = isError && !devices;
  // Atama listesi alınamadıysa cihazın boşta olduğu bilinemez; ata/sil kapalı tutulur.
  const assignmentsUnknown = !activeAssignments;

  return (
    <>
      <Page
        title={t('title')}
        description={devices?.length ? t('description') : undefined}
        actions={
          farmId ? (
            <Button size="icon" variant="ghost" onPress={() => setFormOpen(true)} accessibilityLabel={t('new')}>
              <PlusIcon size={22} />
            </Button>
          ) : undefined
        }
      >
        <FlatList
          data={loading || showError ? [] : (devices ?? [])}
          keyExtractor={(item) => item._id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ flexGrow: 1, gap: 8, paddingHorizontal: 16, paddingBottom: insets.bottom + 32 }}
          refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refreshAll} tintColor={muted} />}
          ListEmptyComponent={
            loading ? (
              <ListSkeleton />
            ) : showError ? (
              <ErrorView onRetry={refreshAll} retrying={isRefetching} />
            ) : (
              <EmptyView
                icon={<DeviceIcon tone="muted-foreground" />}
                title={t('empty')}
                description={t('emptyDescription')}
                actionLabel={farmId ? t('new') : undefined}
                onAction={farmId ? () => setFormOpen(true) : undefined}
              />
            )
          }
          renderItem={({ item }) => {
            const assignment = assignmentMap.get(item._id);
            const subtitle = assignment
              ? `${t('assignedAnimal')}: ${assignment.animalLabel}`
              : item.firmwareVersion
                ? `v${item.firmwareVersion} · ${t('unassigned')}`
                : t('unassigned');

            return (
              // Satır dokunuşu aksiyon menüsünü açar (ata / atamayı kaldır / sil).
              <Menu>
                <Menu.Trigger>
                  <Item variant="outline" accessibilityHint={t('common:actions.more')}>
                    <Item.Media variant="icon">
                      <DeviceIcon />
                    </Item.Media>
                    <Item.Content>
                      <Item.Title numberOfLines={1}>{item.deviceCode}</Item.Title>
                      <Item.Description numberOfLines={1}>{subtitle}</Item.Description>
                    </Item.Content>
                    <Item.Actions>
                      <Badge variant={STATUS_BADGE[item.status] ?? 'secondary'}>{t(`status.${item.status}`)}</Badge>
                    </Item.Actions>
                  </Item>
                </Menu.Trigger>
                <Menu.Content align="end" width={260}>
                  {/* Atanmış cihaz silinemez — önce atama kaldırılır; aksiyonlar atama durumuna göre değişir. */}
                  {assignment ? (
                    <Menu.Item
                      variant="destructive"
                      icon={<UnassignIcon size={16} tone="destructive" />}
                      onSelect={() => confirmUnassign(assignment.assignmentId)}
                    >
                      {t('unassignTitle')}
                    </Menu.Item>
                  ) : (
                    <>
                      <Menu.Item
                        icon={<AssignmentIcon size={16} />}
                        disabled={assignmentsUnknown}
                        onSelect={() => setAssignDeviceId(item._id)}
                      >
                        {t('assignTitle')}
                      </Menu.Item>
                      <Menu.Separator />
                      <Menu.Item
                        variant="destructive"
                        icon={<TrashIcon size={16} color={destructive} />}
                        disabled={assignmentsUnknown}
                        onSelect={() => confirmDelete(item)}
                      >
                        {t('common:actions.delete')}
                      </Menu.Item>
                    </>
                  )}
                </Menu.Content>
              </Menu>
            );
          }}
        />
      </Page>

      {farmId ? <DeviceFormSheet open={formOpen} onOpenChange={setFormOpen} farmId={farmId} /> : null}

      <AssignDeviceSheet
        open={assignDeviceId !== null}
        onOpenChange={(open) => !open && setAssignDeviceId(null)}
        deviceId={assignDeviceId}
        animals={animals}
      />
      {dialog}
    </>
  );
}
