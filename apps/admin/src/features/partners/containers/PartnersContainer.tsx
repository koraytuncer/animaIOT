import { PAGE_HEADERS } from '@/lib/adminCopy';
import { NO_PERMISSION_HINT, usePermission } from '@/hooks/usePermission';
import { partnerDetailPath } from '@/routes/paths';
import { Button, DataTable, PageHeader } from '@repo/ui';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPartnerColumns } from '../components/PartnerColumns';
import { PartnerFormSheet } from '../components/PartnerFormSheet';
import { useCreatePartner, usePartners, useUpdatePartnerInfo } from '../hooks/usePartners';
import type { PartnerCreateInput, PartnerEditInput } from '../schemas/partnerSchema';
import type { PartnerListItem } from '../types/partnerTypes';

export function PartnersContainer() {
  // Yazma işlemleri yalnızca admin/superadmin rolüne açık (observer ve support salt okur).
  const { canManage } = usePermission();
  const navigate = useNavigate();
  const { data: partners = [], isError } = usePartners();
  const createPartner = useCreatePartner();
  const updatePartner = useUpdatePartnerInfo();
  const [formOpen, setFormOpen] = useState(false);
  const [editPartner, setEditPartner] = useState<PartnerListItem | null>(null);

  const columns = createPartnerColumns({
    onDetail: (id) => navigate(partnerDetailPath(id)),
    onEdit: canManage
      ? (partner) => {
      setEditPartner(partner);
      setFormOpen(true);
    }
      : undefined,
  });

  function handleFormOpenChange(open: boolean) {
    setFormOpen(open);
    if (!open) setEditPartner(null);
  }

  function handleCreate(values: PartnerCreateInput) {
    createPartner.mutate(values, { onSuccess: () => handleFormOpenChange(false) });
  }

  function handleUpdate(values: PartnerEditInput) {
    if (!editPartner) return;
    updatePartner.mutate(
      { id: editPartner._id, input: values },
      { onSuccess: () => handleFormOpenChange(false) },
    );
  }

  return (
    <div className="p-4 lg:p-6">
      <PageHeader
        title={PAGE_HEADERS.partners}
        description="Partner oluşturun, cihaz atayın ve API anahtarlarını yönetin."
      />
      {isError ? (
        <p className="text-destructive">Partnerler yüklenemedi.</p>
      ) : (
        <DataTable
          columns={columns}
          data={partners}
          emptyMessage="Henüz partner kaydı yok."
          searchPlaceholder="Partner ara..."
          toolbarActions={
            <Button
              onClick={() => {
                setEditPartner(null);
                setFormOpen(true);
              }}
              disabled={!canManage}
              title={!canManage ? NO_PERMISSION_HINT : undefined}
            >
              <Plus className="h-4 w-4" /> Yeni Partner
            </Button>
          }
        />
      )}

      <PartnerFormSheet
        key={editPartner?._id ?? 'create'}
        open={formOpen}
        onOpenChange={handleFormOpenChange}
        partner={editPartner}
        loading={createPartner.isPending || updatePartner.isPending}
        onCreate={handleCreate}
        onUpdate={handleUpdate}
      />
    </div>
  );
}
