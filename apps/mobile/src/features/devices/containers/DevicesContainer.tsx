import { Cpu, Link2, Plus, Trash2, Unlink } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, FlatList, Pressable, View } from 'react-native';
import { Button, Icon } from '@/components/ui';
import { Screen } from '@/components/common/Screen';
import { ScreenHeader } from '@/components/common/ScreenHeader';
import { EmptyState, ListRow, ListRowSeparator, ListSkeleton, StatusBadge } from '@/components/widgets';
import { TAB_BAR_CONTENT_INSET } from '@/lib/styles';
import { useAnimals } from '@/features/animals/hooks/useAnimals';
import { AssignDeviceSheet } from '../components/AssignDeviceSheet';
import { DeviceFormSheet } from '../components/DeviceFormSheet';
import {
  useActiveAssignments,
  useDeleteDevice,
  useDevices,
  useEndAssignment,
} from '../hooks/useDevices';
import type { Device } from '../types/deviceTypes';
import { useFarms } from '@/features/farms/hooks/useFarms';
import { useFarmStore } from '@/store/farmStore';

const STATUS_TONE = {
  online: 'success',
  offline: 'destructive',
  unknown: 'muted',
} as const;

export function DevicesContainer() {
  const { t } = useTranslation('devices');
  const { data: farms } = useFarms();
  const activeFarmId = useFarmStore((s) => s.activeFarmId);
  const farmId = activeFarmId ?? farms?.[0]?._id;
  const { data: devices = [], isLoading } = useDevices(farmId, { enabled: !!farmId });
  const { data: animals = [] } = useAnimals(farmId, { enabled: !!farmId });
  const { data: activeAssignments = [] } = useActiveAssignments();
  const deleteDevice = useDeleteDevice();
  const endAssignment = useEndAssignment();
  const [formOpen, setFormOpen] = useState(false);
  const [assignDeviceId, setAssignDeviceId] = useState<string | null>(null);

  const assignmentMap = useMemo(() => {
    const map = new Map<string, { assignmentId: string; animalLabel: string }>();
    for (const a of activeAssignments) {
      const animal = animals.find((an) => an._id === a.animalId);
      const label = animal
        ? `${animal.earTag}${animal.name ? ` - ${animal.name}` : ''}`
        : '—';
      map.set(a.deviceId, { assignmentId: a._id, animalLabel: label });
    }
    return map;
  }, [activeAssignments, animals]);

  function confirmDelete(device: Device) {
    if (assignmentMap.has(device._id)) return;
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

  if (isLoading) return <ListSkeleton />;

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

      <FlatList
        data={devices}
        keyExtractor={(item) => item._id}
        contentContainerStyle={{ paddingBottom: TAB_BAR_CONTENT_INSET, flexGrow: 1 }}
        showsVerticalScrollIndicator={false}
        ItemSeparatorComponent={ListRowSeparator}
        ListEmptyComponent={
          <EmptyState
            icon={Cpu}
            title={t('empty')}
            description={t('emptyDescription')}
            actionLabel={farmId ? t('new') : undefined}
            onAction={farmId ? () => setFormOpen(true) : undefined}
          />
        }
        renderItem={({ item }) => {
          const assignment = assignmentMap.get(item._id);
          const subtitle = assignment
            ? `${t('assignedAnimal')}: ${assignment.animalLabel}`
            : item.firmwareVersion
              ? `v${item.firmwareVersion} · ${t('unassigned')}`
              : t('unassigned');

          return (
            <ListRow
              title={item.deviceCode}
              subtitle={subtitle}
              icon={Cpu}
              iconTintClassName="bg-info/10"
              iconColorClassName="text-info"
              trailing={
                <View className="flex-row items-center gap-1">
                  <StatusBadge
                    label={t(`status.${item.status}`)}
                    tone={STATUS_TONE[item.status as keyof typeof STATUS_TONE] ?? 'muted'}
                  />
                  {assignment ? (
                    <Pressable
                      onPress={() => confirmUnassign(assignment.assignmentId)}
                      hitSlop={8}
                      className="h-9 w-9 items-center justify-center rounded-md active:bg-accent"
                    >
                      <Icon as={Unlink} size={16} className="text-warning" />
                    </Pressable>
                  ) : (
                    <>
                      <Pressable
                        onPress={() => setAssignDeviceId(item._id)}
                        hitSlop={8}
                        className="h-9 w-9 items-center justify-center rounded-md active:bg-accent"
                      >
                        <Icon as={Link2} size={16} className="text-primary" />
                      </Pressable>
                      <Pressable
                        onPress={() => confirmDelete(item)}
                        hitSlop={8}
                        className="h-9 w-9 items-center justify-center rounded-md active:bg-accent"
                      >
                        <Icon as={Trash2} size={16} className="text-destructive" />
                      </Pressable>
                    </>
                  )}
                </View>
              }
            />
          );
        }}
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
