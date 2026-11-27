import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FlatList, RefreshControl } from 'react-native';
import { useConfirm } from '@/components/ConfirmDialog';
import { EmptyView, ErrorView, ListSkeleton } from '@/components/StateViews';
import { useAnimals } from '@/features/animals/hooks/useAnimals';
import { useActiveFarmId } from '@/features/farms/hooks/useActiveFarmId';
import {
  ActionSheet,
  GroupedItem,
  HeaderButton,
  Row,
  ScreenHeader,
  StatusText,
  useColors,
  useScreenScroll,
  type SheetAction,
  type StatusTone,
} from '@/ui';
import { AssignDeviceSheet } from '../components/AssignDeviceSheet';
import { DeviceFormSheet } from '../components/DeviceFormSheet';
import { useActiveAssignments, useDeleteDevice, useDevices, useEndAssignment } from '../hooks/useDevices';
import type { Device } from '../types/deviceTypes';

const STATUS_TONE: Record<string, StatusTone> = {
  online: 'success',
  offline: 'destructive',
  unknown: 'muted',
};

/** Cihaz listesi — satıra dokununca işlemler alttan açılır (ata / atamayı kaldır / sil). */
export function DevicesContainer() {
  const { t } = useTranslation('devices');
  const colors = useColors();
  const scroll = useScreenScroll(0);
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
  // Kapanış animasyonu boyunca başlık/işlemler yerinde kalsın diye seçim kapanışta silinmez.
  const [selected, setSelected] = useState<Device | null>(null);
  const [actionsOpen, setActionsOpen] = useState(false);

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
  const rows = loading || showError ? [] : (devices ?? []);

  // Atanmış cihaz silinemez — önce atama kaldırılır; işlemler atama durumuna göre değişir.
  const selectedAssignment = selected ? assignmentMap.get(selected._id) : undefined;
  const actions: SheetAction[] = !selected
    ? []
    : selectedAssignment
      ? [
          {
            label: t('unassignTitle'),
            destructive: true,
            onPress: () => confirmUnassign(selectedAssignment.assignmentId),
          },
        ]
      : [
          { label: t('assignTitle'), disabled: assignmentsUnknown, onPress: () => setAssignDeviceId(selected._id) },
          {
            label: t('common:actions.delete'),
            destructive: true,
            disabled: assignmentsUnknown,
            onPress: () => confirmDelete(selected),
          },
        ];

  return (
    <>
      <ScreenHeader
        large
        title={t('title')}
        right={
          farmId ? <HeaderButton label={t('common:actions.add')} onPress={() => setFormOpen(true)} /> : undefined
        }
      />
      <FlatList
        {...scroll}
        data={rows}
        keyExtractor={(item) => item._id}
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refreshAll} tintColor={colors.muted} />}
        ListEmptyComponent={
          loading ? (
            <ListSkeleton />
          ) : showError ? (
            <ErrorView onRetry={refreshAll} retrying={isRefetching} />
          ) : (
            <EmptyView
              title={t('empty')}
              description={t('emptyDescription')}
              actionLabel={farmId ? t('new') : undefined}
              onAction={farmId ? () => setFormOpen(true) : undefined}
            />
          )
        }
        renderItem={({ item, index }) => {
          const assignment = assignmentMap.get(item._id);
          const subtitle = assignment
            ? `${t('assignedAnimal')}: ${assignment.animalLabel}`
            : item.firmwareVersion
              ? `v${item.firmwareVersion} · ${t('unassigned')}`
              : t('unassigned');

          return (
            <GroupedItem index={index} count={rows.length}>
              <Row
                title={item.deviceCode}
                subtitle={subtitle}
                trailing={
                  <StatusText tone={STATUS_TONE[item.status] ?? 'muted'}>{t(`status.${item.status}`)}</StatusText>
                }
                accessibilityHint={t('common:actions.more')}
                onPress={() => {
                  setSelected(item);
                  setActionsOpen(true);
                }}
              />
            </GroupedItem>
          );
        }}
      />

      <ActionSheet
        open={actionsOpen}
        onOpenChange={setActionsOpen}
        title={selected?.deviceCode ?? ''}
        actions={actions}
      />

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
