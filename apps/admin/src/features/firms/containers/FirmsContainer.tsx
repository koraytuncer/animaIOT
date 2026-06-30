import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { Button, PageHeader, DataTable } from '@repo/ui';
import { createFirmColumns } from '../components/FirmColumns';
import { FirmFormSheet } from '../components/FirmFormSheet';
import { useCreateFirm, useFirms, useUpdateFirmInfo } from '../hooks/useFirms';
import type { FirmCreateInput, FirmEditInput } from '../schemas/firmSchema';
import type { FirmaListItem } from '../types/firmTypes';
import { firmDetailPath } from '@/routes/paths';

export function FirmsContainer() {
  const navigate = useNavigate();
  const { data: firms = [], isError } = useFirms();
  const createFirm = useCreateFirm();
  const updateFirm = useUpdateFirmInfo();
  const [formOpen, setFormOpen] = useState(false);
  const [editFirm, setEditFirm] = useState<FirmaListItem | null>(null);

  const columns = createFirmColumns({
    onDetail: (id) => navigate(firmDetailPath(id)),
    onEdit: (firm) => {
      setEditFirm(firm);
      setFormOpen(true);
    },
  });

  function handleFormOpenChange(open: boolean) {
    setFormOpen(open);
    if (!open) setEditFirm(null);
  }

  function handleCreate(values: FirmCreateInput) {
    createFirm.mutate(values, { onSuccess: () => handleFormOpenChange(false) });
  }

  function handleUpdate(values: FirmEditInput) {
    if (!editFirm) return;
    updateFirm.mutate(
      { id: editFirm._id, input: values },
      { onSuccess: () => handleFormOpenChange(false) },
    );
  }

  return (
    <div className="p-4 lg:p-6">
      <PageHeader
        title="Firmalar"
        description="Firma oluşturun, cihaz atayın ve API anahtarlarını yönetin."
      />
      {isError ? (
        <p className="text-destructive">Firmalar yüklenemedi.</p>
      ) : (
        <DataTable
          columns={columns}
          data={firms}
          emptyMessage="Henüz firma kaydı yok."
          searchPlaceholder="Firma ara..."
          toolbarActions={
            <Button
              onClick={() => {
                setEditFirm(null);
                setFormOpen(true);
              }}
            >
              <Plus className="h-4 w-4" /> Yeni Firma
            </Button>
          }
        />
      )}

      <FirmFormSheet
        key={editFirm?._id ?? 'create'}
        open={formOpen}
        onOpenChange={handleFormOpenChange}
        firm={editFirm}
        loading={createFirm.isPending || updateFirm.isPending}
        onCreate={handleCreate}
        onUpdate={handleUpdate}
      />
    </div>
  );
}
