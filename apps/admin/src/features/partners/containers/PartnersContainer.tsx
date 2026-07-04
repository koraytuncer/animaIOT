import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { Button, PageHeader, DataTable } from '@repo/ui';
import { createPartnerColumns } from '../components/PartnerColumns';
import { PartnerFormSheet } from '../components/PartnerFormSheet';
import { useCreateFirm, usePartners, useUpdateFirmInfo } from '../hooks/usePartners';
import type { FirmCreateInput, FirmEditInput } from '../schemas/partnerSchema';
import type { PartnerListItem } from '../types/partnerTypes';
import { partnerDetailPath } from '@/routes/paths';

export function PartnersContainer() {
  const navigate = useNavigate();
  const { data: partners = [], isError } = usePartners();
  const createFirm = useCreateFirm();
  const updateFirm = useUpdateFirmInfo();
  const [formOpen, setFormOpen] = useState(false);
  const [editFirm, setEditFirm] = useState<PartnerListItem | null>(null);

  const columns = createPartnerColumns({
    onDetail: (id) => navigate(partnerDetailPath(id)),
    onEdit: (partner) => {
      setEditFirm(partner);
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
        title="Partnerlar"
        description="Partner oluşturun, cihaz atayın ve API anahtarlarını yönetin."
      />
      {isError ? (
        <p className="text-destructive">Partnerlar yüklenemedi.</p>
      ) : (
        <DataTable
          columns={columns}
          data={partners}
          emptyMessage="Henüz partner kaydı yok."
          searchPlaceholder="Partner ara..."
          toolbarActions={
            <Button
              onClick={() => {
                setEditFirm(null);
                setFormOpen(true);
              }}
            >
              <Plus className="h-4 w-4" /> Yeni Partner
            </Button>
          }
        />
      )}

      <PartnerFormSheet
        key={editFirm?._id ?? 'create'}
        open={formOpen}
        onOpenChange={handleFormOpenChange}
        partner={editFirm}
        loading={createFirm.isPending || updateFirm.isPending}
        onCreate={handleCreate}
        onUpdate={handleUpdate}
      />
    </div>
  );
}
