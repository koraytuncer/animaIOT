import { useState } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { PAGE_META } from '@/components/common/pageMeta';
import { DataTable } from '@/components/common/DataTable';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { useAnimals } from '@/features/animals/hooks/useAnimals';
import { useFarms } from '@/features/farms/hooks/useFarms';
import {
  useDevices,
  useCreateDevice,
  useUpdateDevice,
  useDeleteDevice,
  useAssignDevice,
  useActiveAssignments,
  useEndAssignment,
} from '../hooks/useDevices';
import { createDeviceColumns } from '../components/DeviceColumns';
import { DeviceFormDialog } from '../components/DeviceFormDialog';
import { AssignDeviceDialog } from '../components/AssignDeviceDialog';
import type { Device } from '../types/deviceTypes';
import type {
  DeviceCreateValues,
  DeviceUpdateValues,
  AssignmentFormValues,
} from '../schemas/deviceSchema';
import { useActiveFarmScope } from '@/hooks/useActiveFarmScope';

export function DevicesContainer() {
  const { activeFarmId, farmId, queryOptions, hydrated } = useActiveFarmScope();
  const { data: devices = [] } = useDevices(farmId, queryOptions);
  const { data: animals = [] } = useAnimals(farmId, queryOptions);
  const { data: farms = [] } = useFarms();
  const activeFarm = farms.find((farm) => farm._id === activeFarmId);
  const { data: activeAssignments = [] } = useActiveAssignments();
  const createDevice = useCreateDevice();
  const updateDevice = useUpdateDevice();
  const deleteDevice = useDeleteDevice();
  const assignDevice = useAssignDevice();
  const endAssignment = useEndAssignment();

  const [formOpen, setFormOpen] = useState(false);
  const [editDevice, setEditDevice] = useState<Device | null>(null);
  const [assignDeviceId, setAssignDeviceId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const isSaving = createDevice.isPending || updateDevice.isPending;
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

  // Atama diyaloğunda yalnızca cihazla aynı çiftlikteki hayvanlar listelenir
  // (API de aynı kuralı uygular).
  const assignableAnimals = animals;

  function handleFormOpenChange(open: boolean) {
    setFormOpen(open);
    if (!open) setEditDevice(null);
  }

  function handleCreate(values: DeviceCreateValues) {
    if (!activeFarmId) return;
    createDevice.mutate(
      { ...values, farmId: activeFarmId },
      { onSuccess: () => handleFormOpenChange(false) },
    );
  }

  function handleUpdate(values: DeviceUpdateValues) {
    if (!editDevice) return;
    updateDevice.mutate(
      { id: editDevice._id, input: values },
      { onSuccess: () => handleFormOpenChange(false) },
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
    farmName,
    activeAssignment,
    onAssign: setAssignDeviceId,
    onUnassign: (assignmentId) => endAssignment.mutate(assignmentId),
    onEdit: (device) => {
      setEditDevice(device);
      setFormOpen(true);
    },
    onDelete: setDeleteId,
  });

  return (
    <div className="p-8">
      <PageHeader
        title={PAGE_META.devices.title}
        subtitle={activeFarm?.name}
        description={PAGE_META.devices.description}
        action={
          activeFarmId ? (
            <DeviceFormDialog
              open={formOpen}
              onOpenChange={handleFormOpenChange}
              device={editDevice}
              loading={isSaving}
              onCreateOpen={() => setEditDevice(null)}
              onCreate={handleCreate}
              onUpdate={handleUpdate}
            />
          ) : null
        }
      />
      {!hydrated ? (
        <p className="text-muted-foreground">Yükleniyor...</p>
      ) : !activeFarmId ? (
        <p className="text-muted-foreground">Listelemek için sidebar&apos;dan bir çiftlik seçin.</p>
      ) : (
        <DataTable columns={columns} data={devices} emptyMessage="Bu çiftlikte henüz cihaz yok" />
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
        title="Cihazı sil"
        description="Bu cihazı silmek istediğinize emin misiniz?"
        destructive
        confirmLabel="Sil"
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
