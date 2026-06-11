import { useState } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { DataTable } from '@/components/common/DataTable';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { useAnimals } from '@/features/animals/hooks/useAnimals';
import { useDevices, useCreateDevice, useDeleteDevice, useAssignDevice } from '../hooks/useDevices';
import { createDeviceColumns } from '../components/DeviceColumns';
import { DeviceFormDialog } from '../components/DeviceFormDialog';
import { AssignDeviceDialog } from '../components/AssignDeviceDialog';
import type { DeviceFormValues, AssignmentFormValues } from '../schemas/deviceSchema';

export function DevicesContainer() {
  const { data: devices = [] } = useDevices();
  const { data: animals = [] } = useAnimals();
  const createDevice = useCreateDevice();
  const deleteDevice = useDeleteDevice();
  const assignDevice = useAssignDevice();

  const [formOpen, setFormOpen] = useState(false);
  const [assignDeviceId, setAssignDeviceId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  function handleCreate(values: DeviceFormValues) {
    createDevice.mutate(values, { onSuccess: () => setFormOpen(false) });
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

  const columns = createDeviceColumns({ onAssign: setAssignDeviceId, onDelete: setDeleteId });

  return (
    <div className="p-8">
      <PageHeader
        title="Cihazlar"
        action={
          <DeviceFormDialog
            open={formOpen}
            onOpenChange={setFormOpen}
            loading={createDevice.isPending}
            onSubmit={handleCreate}
          />
        }
      />
      <DataTable columns={columns} data={devices} emptyMessage="Henüz cihaz yok" />
      <AssignDeviceDialog
        open={assignDeviceId !== null}
        onOpenChange={(open) => !open && setAssignDeviceId(null)}
        animals={animals}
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
