import { useState } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { DataTable } from '@/components/common/DataTable';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { useAnimals } from '@/features/animals/hooks/useAnimals';
import {
  useDevices,
  useCreateDevice,
  useUpdateDevice,
  useDeleteDevice,
  useAssignDevice,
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

export function DevicesContainer() {
  const { data: devices = [] } = useDevices();
  const { data: animals = [] } = useAnimals();
  const createDevice = useCreateDevice();
  const updateDevice = useUpdateDevice();
  const deleteDevice = useDeleteDevice();
  const assignDevice = useAssignDevice();

  const [formOpen, setFormOpen] = useState(false);
  const [editDevice, setEditDevice] = useState<Device | null>(null);
  const [assignDeviceId, setAssignDeviceId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const isSaving = createDevice.isPending || updateDevice.isPending;

  function handleFormOpenChange(open: boolean) {
    setFormOpen(open);
    if (!open) setEditDevice(null);
  }

  function handleCreate(values: DeviceCreateValues) {
    createDevice.mutate(values, { onSuccess: () => handleFormOpenChange(false) });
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
    onAssign: setAssignDeviceId,
    onEdit: (device) => {
      setEditDevice(device);
      setFormOpen(true);
    },
    onDelete: setDeleteId,
  });

  return (
    <div className="p-8">
      <PageHeader
        title="Cihazlar"
        action={
          <DeviceFormDialog
            open={formOpen}
            onOpenChange={handleFormOpenChange}
            device={editDevice}
            loading={isSaving}
            onCreate={handleCreate}
            onUpdate={handleUpdate}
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
