import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { PageHeader, DataTable, ConfirmDialog, Button } from '@repo/ui';
import { createDeviceColumns } from '../components/DeviceColumns';
import { DeviceFormSheet } from '../components/DeviceFormSheet';
import { DeviceDetailDialog } from '../components/DeviceDetailDialog';
import {
  useCreateDevice,
  useDeleteDevice,
  useDevices,
  useUpdateDevice,
} from '../hooks/useDevices';
import type { AdminDevice } from '../types/deviceTypes';
import type { DeviceCreateInput } from '../schemas/deviceSchema';

export function DevicesContainer() {
  const { data: devices = [], isError } = useDevices();
  const createDevice = useCreateDevice();
  const updateDevice = useUpdateDevice();
  const deleteDevice = useDeleteDevice();

  const [formOpen, setFormOpen] = useState(false);
  const [editDevice, setEditDevice] = useState<AdminDevice | null>(null);
  const [detailDevice, setDetailDevice] = useState<AdminDevice | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [bulkDeleteIds, setBulkDeleteIds] = useState<string[] | null>(null);

  const isSaving = createDevice.isPending || updateDevice.isPending;

  function handleFormOpenChange(open: boolean) {
    setFormOpen(open);
    if (!open) setEditDevice(null);
  }

  function handleCreate(values: DeviceCreateInput) {
    createDevice.mutate(values, { onSuccess: () => handleFormOpenChange(false) });
  }

  function handleUpdate(values: DeviceCreateInput) {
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

  function handleConfirmBulkDelete() {
    if (!bulkDeleteIds) return;
    // Seçili cihazları sırayla sil
    bulkDeleteIds.forEach((id) => deleteDevice.mutate(id));
    setBulkDeleteIds(null);
  }

  const columns = createDeviceColumns({
    onDetail: setDetailDevice,
    onEdit: (device) => {
      setEditDevice(device);
      setFormOpen(true);
    },
    onDelete: setDeleteId,
  });

  return (
    <div className="p-4 lg:p-6">
      <PageHeader
        title="Cihazlar"
        description="Cihaz kütüğünü yönetin, konfigürasyon ve firmware atayın."
      />
      {isError ? (
        <p className="text-destructive">Cihazlar yüklenemedi.</p>
      ) : (
        <DataTable
          columns={columns}
          data={devices}
          emptyMessage="Henüz cihaz kaydı yok."
          searchPlaceholder="Cihaz ara..."
          enableSelection
          toolbarActions={
            <Button onClick={() => { setEditDevice(null); setFormOpen(true); }}>
              <Plus className="h-4 w-4" /> Yeni Cihaz
            </Button>
          }
          bulkActions={(rows) => (
            <Button
              variant="destructive"
              onClick={() => setBulkDeleteIds(rows.map((r) => r._id))}
            >
              <Trash2 className="h-4 w-4" /> Sil
            </Button>
          )}
        />
      )}
      <DeviceFormSheet
        open={formOpen}
        onOpenChange={handleFormOpenChange}
        device={editDevice}
        loading={isSaving}
        onCreate={handleCreate}
        onUpdate={handleUpdate}
      />
      <DeviceDetailDialog
        open={detailDevice !== null}
        onOpenChange={(open) => !open && setDetailDevice(null)}
        device={detailDevice}
        onEdit={(device) => {
          setEditDevice(device);
          setFormOpen(true);
        }}
      />
      <ConfirmDialog
        open={deleteId !== null}
        onOpenChange={(open) => !open && setDeleteId(null)}
        title="Cihazı sil"
        description="Bu cihaz kaydı kalıcı olarak silinir."
        destructive
        confirmLabel="Sil"
        onConfirm={handleConfirmDelete}
      />
      <ConfirmDialog
        open={bulkDeleteIds !== null}
        onOpenChange={(open) => !open && setBulkDeleteIds(null)}
        title="Seçili cihazları sil"
        description={`${bulkDeleteIds?.length ?? 0} cihaz kalıcı olarak silinir.`}
        destructive
        confirmLabel="Sil"
        onConfirm={handleConfirmBulkDelete}
      />
    </div>
  );
}
