import { DeviceConfigDialog } from '@/features/firmware/components/DeviceConfigDialog';
import { NO_PERMISSION_HINT, usePermission } from '@/hooks/usePermission';
import { PAGE_HEADERS } from '@/lib/adminCopy';
import { Button, ConfirmDialog, DataTable, PageHeader } from '@repo/ui';
import { Plus, Settings2, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { createDeviceColumns } from '../components/DeviceColumns';
import { DeviceDetailDialog } from '../components/DeviceDetailDialog';
import { DeviceFormSheet } from '../components/DeviceFormSheet';
import { BulkDeviceCredentialsDialog, type DeviceIssuedCredential } from '../components/BulkDeviceCredentialsDialog';

import {
  useBulkCreateDevice,
  useBulkDeleteDevices,
  useCreateDevice,
  useDeleteDevice,
  useDevices,
  useUpdateDevice,
} from '../hooks/useDevices';
import type { DeviceBulkCreateInput, DeviceCreateInput } from '../schemas/deviceSchema';
import type { AdminDevice } from '../types/deviceTypes';

export function DevicesContainer() {
  // Yazma işlemleri yalnızca admin/superadmin rolüne açık (observer ve support salt okur).
  const { canManage } = usePermission();
  const { data: devices = [], isError } = useDevices();
  const createDevice = useCreateDevice();
  const bulkCreateDevice = useBulkCreateDevice();
  const updateDevice = useUpdateDevice();
  const deleteDevice = useDeleteDevice();
  const bulkDeleteDevices = useBulkDeleteDevices();

  const [formOpen, setFormOpen] = useState(false);
  const [editDevice, setEditDevice] = useState<AdminDevice | null>(null);
  const [detailDevice, setDetailDevice] = useState<AdminDevice | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [bulkDeleteIds, setBulkDeleteIds] = useState<string[] | null>(null);
  const [configOpen, setConfigOpen] = useState(false);
  const [initialSelectedDeviceIds, setInitialSelectedDeviceIds] = useState<string[]>([]);


  const [bulkCredentials, setBulkCredentials] = useState<DeviceIssuedCredential[]>([]);
  const [credentialsDialogOpen, setCredentialsDialogOpen] = useState(false);

  const isSaving = createDevice.isPending || bulkCreateDevice.isPending || updateDevice.isPending;

  function handleFormOpenChange(open: boolean) {
    setFormOpen(open);
    if (!open) setEditDevice(null);
  }

  function handleCreate(values: DeviceCreateInput) {
    createDevice.mutate(values, {
      onSuccess: (created) => {
        handleFormOpenChange(false);
        if (created.deviceSecret && created.pairingCode) {
          setBulkCredentials([
            {
              deviceCode: created.deviceCode,
              deviceSecret: created.deviceSecret,
              pairingCode: created.pairingCode,
            },
          ]);
          setCredentialsDialogOpen(true);
        }
      },
    });
  }

  function handleBulkCreate(values: DeviceBulkCreateInput) {
    bulkCreateDevice.mutate(values, {
      onSuccess: (result) => {
        handleFormOpenChange(false);
        const credentials =
          result.issuedCredentials ??
          result.issuedSecrets?.map((item) => ({
            deviceCode: item.deviceCode,
            deviceSecret: item.deviceSecret,
            pairingCode: '',
          })) ??
          [];
        if (credentials.length > 0) {
          setBulkCredentials(credentials);
          setCredentialsDialogOpen(true);
        }
      },
    });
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
    const ids = bulkDeleteIds;
    setBulkDeleteIds(null);
    bulkDeleteDevices.mutate(ids);
  }

  const columns = createDeviceColumns({
    onDetail: setDetailDevice,
    onEdit: canManage
      ? (device) => {
      setEditDevice(device);
      setFormOpen(true);
    }
      : undefined,
    onDelete: canManage ? setDeleteId : undefined,
  });

  return (
    <div className="p-4 lg:p-6">
      <PageHeader
        title={PAGE_HEADERS.devices}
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
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  setInitialSelectedDeviceIds([]);
                  setConfigOpen(true);
                }}
                disabled={!canManage}
                title={!canManage ? NO_PERMISSION_HINT : undefined}
              >
                <Settings2 className="h-4 w-4" /> Cihaz Konfigürasyonu
              </Button>
              <Button
              onClick={() => { setEditDevice(null); setFormOpen(true); }}
              disabled={!canManage} title={!canManage ? NO_PERMISSION_HINT : undefined}
            >
                <Plus className="h-4 w-4" /> Yeni Cihaz
              </Button>
            </div>
          }
          bulkActions={!canManage ? undefined : (rows) => (
            <div className="flex gap-2">
              <Button
                variant="outline"
                className="bg-background"
                onClick={() => {
                  setInitialSelectedDeviceIds(rows.map((r) => r._id));
                  setConfigOpen(true);
                }}
              >
                <Settings2 className="h-4 w-4" /> Konfigürasyon Uygula
              </Button>
              <Button
                variant="destructive"
                onClick={() => setBulkDeleteIds(rows.map((r) => r._id))}
              >
                <Trash2 className="h-4 w-4" /> Sil
              </Button>
            </div>
          )}

        />
      )}
      <DeviceFormSheet
        open={formOpen}
        onOpenChange={handleFormOpenChange}
        device={editDevice}
        loading={isSaving}
        onCreate={handleCreate}
        onBulkCreate={handleBulkCreate}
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
      <DeviceConfigDialog
        open={configOpen}
        onOpenChange={setConfigOpen}
        initialSelectedIds={initialSelectedDeviceIds}
      />

      <BulkDeviceCredentialsDialog
        open={credentialsDialogOpen}
        onOpenChange={setCredentialsDialogOpen}
        credentials={bulkCredentials}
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
