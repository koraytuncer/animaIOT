import { Cpu, Link2, Plus, Trash2, Unlink } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, FlatList, RefreshControl } from 'react-native';
import { Button, Icon } from '@/components/ui';
import { Screen } from '@/components/common/Screen';
import { ScreenHeader } from '@/components/common/ScreenHeader';
import {
  ActionSheet,
  EmptyState,
  ErrorState,
  ListRow,
  ListSeparator,
  ListSkeleton,
  RowMoreButton,
  StatusBadge,
  rowPosition,
  type ActionSheetItem,
} from '@/components/widgets';
import { useThemeColors } from '@/lib/colors';
import { useAnimals } from '@/features/animals/hooks/useAnimals';
import { useActiveFarmId } from '@/features/farms/hooks/useActiveFarmId';
import { AssignDeviceSheet } from '../components/AssignDeviceSheet';
import { DeviceFormSheet } from '../components/DeviceFormSheet';
import {
  useActiveAssignments,
  useDeleteDevice,
  useDevices,
  useEndAssignment,
} from '../hooks/useDevices';
import type { Device } from '../types/deviceTypes';

const STATUS_TONE = {
  online: 'success',
  offline: 'destructive',
  unknown: 'muted',
} as const;

export function DevicesContainer() {
  const { t } = useTranslation('devices');
  const colors = useThemeColors();
  const farmId = useActiveFarmId();
  const {
    data: devices,
    isPending,
    isError,
    refetch,
    isRefetching,
  } = useDevices(farmId, { enabled: !!farmId });
  const { data: animals = [] } = useAnimals(farmId, { enabled: !!farmId });
  const assignmentsQuery = useActiveAssignments();
  const activeAssignments = assignmentsQuery.data;
  const deleteDevice = useDeleteDevice();
  const endAssignment = useEndAssignment();
  const [formOpen, setFormOpen] = useState(false);
  const [assignDeviceId, setAssignDeviceId] = useState<string | null>(null);
  const [menuDevice, setMenuDevice] = useState<Device | null>(null);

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
    Alert.alert(t('deleteTitle'), t('deleteDescription'), [
      { text: t('common:actions.cancel'), style: 'cancel' },
      {
        text: t('common:actions.delete'),
        style: 'destructive',
        onPress: () => deleteDevice.mutate(device._id),
      },
    ]);
  }

  function confirmUnassign(assignmentId: string) {
    Alert.alert(t('unassignTitle'), t('unassignDescription'), [
      { text: t('common:actions.cancel'), style: 'cancel' },
      {
        text: t('common:actions.unassign'),
        style: 'destructive',
        onPress: () => endAssignment.mutate(assignmentId),
      },
    ]);
  }

  function refreshAll() {
    void refetch();
    void assignmentsQuery.refetch();
  }

  if (isPending && !!farmId) return <ListSkeleton />;

  const list = devices ?? [];
  const menuAssignment = menuDevice ? assignmentMap.get(menuDevice._id) : undefined;

  // Atanmış cihaz silinemez — önce atama kaldırılır; bu yüzden aksiyonlar atama durumuna göre değişir.
  const menuActions: ActionSheetItem[] = menuDevice
    ? menuAssignment
      ? [
          {
            key: 'unassign',
            label: t('unassignTitle'),
            icon: Unlink,
            destructive: true,
            onPress: () => confirmUnassign(menuAssignment.assignmentId),
          },
        ]
      : [
          {
            key: 'assign',
            label: t('assignTitle'),
            icon: Link2,
            // Atama listesi alınamadıysa cihazın boşta olduğu bilinemez; atama kapalı tutulur.
            disabled: !activeAssignments,
            onPress: () => setAssignDeviceId(menuDevice._id),
          },
          {
            key: 'delete',
            label: t('common:actions.delete'),
            icon: Trash2,
            destructive: true,
            disabled: !activeAssignments,
            onPress: () => confirmDelete(menuDevice),
          },
        ]
    : [];

  return (
    <Screen>
      <ScreenHeader
        title={t('title')}
        subtitle={t('description')}
        right={
          farmId ? (
            <Button size="sm" onPress={() => setFormOpen(true)}>
              <Icon as={Plus} size={16} className="text-primary-foreground" />
              {t('new')}
            </Button>
          ) : undefined
        }
      />

      {isError && !devices ? (
        <ErrorState onRetry={refreshAll} retrying={isRefetching} />
      ) : (
        <FlatList
          data={list}
          keyExtractor={(item) => item._id}
          contentContainerClassName="flex-grow px-4 pb-6"
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={isRefetching} onRefresh={refreshAll} tintColor={colors.mutedForeground} />
          }
          ItemSeparatorComponent={ListSeparator}
          ListEmptyComponent={
            <EmptyState
              icon={Cpu}
              title={t('empty')}
              description={t('emptyDescription')}
              actionLabel={farmId ? t('new') : undefined}
              onAction={farmId ? () => setFormOpen(true) : undefined}
            />
          }
          renderItem={({ item, index }) => {
            const assignment = assignmentMap.get(item._id);
            const subtitle = assignment
              ? `${t('assignedAnimal')}: ${assignment.animalLabel}`
              : item.firmwareVersion
                ? `v${item.firmwareVersion} · ${t('unassigned')}`
                : t('unassigned');

            return (
              <ListRow
                position={rowPosition(index, list.length)}
                title={item.deviceCode}
                subtitle={subtitle}
                icon={Cpu}
                trailing={
                  <>
                    <StatusBadge
                      label={t(`status.${item.status}`)}
                      tone={STATUS_TONE[item.status as keyof typeof STATUS_TONE] ?? 'muted'}
                    />
                    <RowMoreButton
                      label={`${item.deviceCode}: ${t('common:actions.more')}`}
                      onPress={() => setMenuDevice(item)}
                    />
                  </>
                }
              />
            );
          }}
        />
      )}

      <ActionSheet
        open={menuDevice !== null}
        onOpenChange={(open) => !open && setMenuDevice(null)}
        title={menuDevice?.deviceCode}
        actions={menuActions}
      />

      {farmId ? <DeviceFormSheet open={formOpen} onOpenChange={setFormOpen} farmId={farmId} /> : null}

      <AssignDeviceSheet
        open={assignDeviceId !== null}
        onOpenChange={(open) => !open && setAssignDeviceId(null)}
        deviceId={assignDeviceId}
        animals={animals}
      />
    </Screen>
  );
}
