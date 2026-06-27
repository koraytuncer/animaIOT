import { firmwareDetailPath } from '@/routes/paths';
import { Button, ConfirmDialog, DataTable, PageHeader } from '@repo/ui';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createFirmwareColumns } from '../components/FirmwareColumns';
import { FirmwareUploadSheet } from '../components/FirmwareUploadSheet';
import { useDeleteFirmware, useFirmwareList, useUploadFirmware } from '../hooks/useFirmware';
import type { FirmwareUploadInput } from '../schemas/firmwareSchema';
import type { FirmwareVersion } from '../types/firmwareTypes';

export function FirmwareContainer() {
  const navigate = useNavigate();
  const { data: firmwares = [], isError } = useFirmwareList();
  const uploadFirmware = useUploadFirmware();
  const deleteFirmware = useDeleteFirmware();

  const [uploadOpen, setUploadOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  function handleUpload(values: FirmwareUploadInput, file: File) {
    uploadFirmware.mutate({ input: values, file }, { onSuccess: () => setUploadOpen(false) });
  }

  function handleConfirmDelete() {
    if (!deleteId) return;
    deleteFirmware.mutate(deleteId, { onSuccess: () => setDeleteId(null) });
  }

  const columns = createFirmwareColumns({
    onDetail: (fw: FirmwareVersion) => navigate(firmwareDetailPath(fw._id)),
    onDelete: setDeleteId,
  });

  return (
    <div className="p-4 lg:p-6">
      <PageHeader
        title="OTA & Firmware"
        description="Firmware versiyonlarini yonetin, cihazlara dagitim yapin."
      />
      {isError ? (
        <p className="text-destructive">Firmware listesi yuklenemedi.</p>
      ) : (
        <DataTable
          columns={columns}
          data={firmwares}
          emptyMessage="Henuz firmware kaydi yok."
          searchPlaceholder="Firmware ara..."
          toolbarActions={
            <Button onClick={() => setUploadOpen(true)}>
              <Plus className="h-4 w-4" /> Yeni Firmware
            </Button>
          }

        />
      )}
      <FirmwareUploadSheet
        open={uploadOpen}
        onOpenChange={setUploadOpen}
        loading={uploadFirmware.isPending}
        onUpload={handleUpload}
      />

      <ConfirmDialog
        open={deleteId !== null}
        onOpenChange={(open) => !open && setDeleteId(null)}
        title="Firmware'i sil"
        description="Bu firmware kaydi kalici olarak silinir."
        destructive
        confirmLabel="Sil"
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
