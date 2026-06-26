import { PAGE_META } from '@/components/common/pageMeta';
import { useAnimals } from '@/features/animals/hooks/useAnimals';
import { useFarms } from '@/features/farms/hooks/useFarms';
import { useActiveFarmScope } from '@/hooks/useActiveFarmScope';
import { ConfirmDialog, DataTable, PageHeader } from '@repo/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AssignDeviceDialog } from '../components/AssignDeviceDialog';
import { createDeviceColumns } from '../components/DeviceColumns';
import { DeviceFormDialog } from '../components/DeviceFormDialog';
import {
  useActiveAssignments,
  useAssignDevice,
  useCreateDevice,
  useDeleteDevice,
  useDevices,
  useEndAssignment,
} from '../hooks/useDevices';
import type {
  AssignmentFormValues,
  DeviceCreateValues,
} from '../schemas/deviceSchema';

export function DevicesContainer() {
  const { t } = useTranslation('devices');
  const { activeFarmId, farmId, queryOptions, hydrated } = useActiveFarmScope();
  const { data: devices = [], isError } = useDevices(farmId, queryOptions);
  const { data: animals = [] } = useAnimals(farmId, queryOptions);
  const { data: farms = [] } = useFarms();
  const { data: activeAssignments = [] } = useActiveAssignments();
  const createDevice = useCreateDevice();
  const deleteDevice = useDeleteDevice();
  const assignDevice = useAssignDevice();
  const endAssignment = useEndAssignment();

  const [formOpen, setFormOpen] = useState(false);
  const [assignDeviceId, setAssignDeviceId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const farmName = (fId: string) => farms.find((f) => f._id === fId)?.name ?? '-';

  const animalLabel = (animalId: string) => {
    const animal = animals.find((a) => a._id === animalId);
    if (!animal) return '-';
    return `${animal.earTag}${animal.name ? ` - ${animal.name}` : ''}`;
  };

  const activeAssignment = (deviceId: string) => {
    const assignment = activeAssignments.find((a) => a.deviceId === deviceId);
    return assignment
      ? { assignmentId: assignment._id, animalLabel: animalLabel(assignment.animalId) }
      : null;
  };

  const assignableAnimals = animals;

  function handleCreate(values: DeviceCreateValues) {
    if (!activeFarmId) return;
    createDevice.mutate(
      { ...values, farmId: activeFarmId },
      { onSuccess: () => setFormOpen(false) },
    );
  }

  function handleConfirmDelete() {
    if (!deleteId) return;
    deleteDevice.mutate(deleteId, { onSuccess: () => setDeleteId(null) });
  }

  function handleAssign(values: AssignmentFormValues) {
    if (!assignDeviceId) return;
    assignDevice.mutate(
      { deviceId: assignDeviceId, animalId: values.animalId },
      { onSuccess: () => setAssignDeviceId(null) },
    );
  }

  const columns = createDeviceColumns({
    t,
    farmName,
    activeAssignment,
    onAssign: setAssignDeviceId,
    onUnassign: (assignmentId) => endAssignment.mutate(assignmentId),
    onDelete: setDeleteId,
  });

  return (
    <div className="p-8">
      <PageHeader
        title={PAGE_META.devices.title}
        description={PAGE_META.devices.description}
      />
      {!hydrated ? (
        <p className="text-muted-foreground">{t('common:status.loading')}</p>
      ) : isError ? (
        <p className="text-destructive">{t('common:status.unexpectedError')}</p>
      ) : !activeFarmId ? (
        <p className="text-muted-foreground">{t('farms:selectFarm')}</p>
      ) : (
        <DataTable
          columns={columns}
          data={devices}
          emptyMessage={t('empty')}
          toolbarActions={
            <DeviceFormDialog
              open={formOpen}
              onOpenChange={setFormOpen}
              loading={createDevice.isPending}
              onCreate={handleCreate}
            />
          }
        />
      )}
      <AssignDeviceDialog
        open={assignDeviceId !== null}
        onOpenChange={(open) => !open && setAssignDeviceId(null)}
        animals={assignableAnimals}
        loading={assignDevice.isPending}
        onSubmit={handleAssign}
      />
      <ConfirmDialog
        open={deleteId !== null}
        onOpenChange={(open) => !open && setDeleteId(null)}
        title={t('deleteTitle')}
        description={t('deleteDescription')}
        destructive
        confirmLabel={t('common:actions.delete')}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
