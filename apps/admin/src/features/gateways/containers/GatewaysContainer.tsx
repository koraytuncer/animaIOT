import { useState } from 'react';
import { NO_PERMISSION_HINT, usePermission } from '@/hooks/usePermission';
import { Plus, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { PAGE_HEADERS } from '@/lib/adminCopy';
import { PageHeader, DataTable, ConfirmDialog, Button } from '@repo/ui';
import { createGatewayColumns } from '../components/GatewayColumns';
import { GatewayFormSheet } from '../components/GatewayFormSheet';
import {
  useGateways,
  useCreateGateway,
  useUpdateGateway,
  useDeleteGateway,
} from '../hooks/useGateways';
import type { Gateway } from '../types/gatewayTypes';
import type { GatewayCreateInput } from '../schemas/gatewaySchema';
import { gatewayDetailPath } from '@/routes/paths';

export function GatewaysContainer() {
  // Yazma işlemleri yalnızca admin/superadmin rolüne açık (observer ve support salt okur).
  const { canManage } = usePermission();
  const navigate = useNavigate();
  const { data: gateways = [], isError } = useGateways();
  const createGateway = useCreateGateway();
  const updateGateway = useUpdateGateway();
  const deleteGateway = useDeleteGateway();

  const [formOpen, setFormOpen] = useState(false);
  const [editGateway, setEditGateway] = useState<Gateway | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [bulkDeleteIds, setBulkDeleteIds] = useState<string[] | null>(null);

  const isSaving = createGateway.isPending || updateGateway.isPending;

  function handleFormOpenChange(open: boolean) {
    setFormOpen(open);
    if (!open) setEditGateway(null);
  }

  function handleCreate(values: GatewayCreateInput) {
    createGateway.mutate(values, { onSuccess: () => handleFormOpenChange(false) });
  }

  function handleUpdate(values: GatewayCreateInput) {
    if (!editGateway) return;
    updateGateway.mutate(
      { id: editGateway._id, input: values },
      { onSuccess: () => handleFormOpenChange(false) },
    );
  }

  function handleConfirmDelete() {
    if (!deleteId) return;
    deleteGateway.mutate(deleteId, { onSuccess: () => setDeleteId(null) });
  }

  function handleConfirmBulkDelete() {
    if (!bulkDeleteIds) return;
    bulkDeleteIds.forEach((id) => deleteGateway.mutate(id));
    setBulkDeleteIds(null);
  }

  const columns = createGatewayColumns({
    onDetail: (gw) => navigate(gatewayDetailPath(gw._id)),
    onEdit: canManage
      ? (gw) => {
      setEditGateway(gw);
      setFormOpen(true);
    }
      : undefined,
    onDelete: canManage ? setDeleteId : undefined,
  });

  return (
    <div className="p-4 lg:p-6">
      <PageHeader
        title={PAGE_HEADERS.gateways}
        description="LoRa gateway ve baz istasyonlarını yönetin."
      />
      {isError ? (
        <p className="text-destructive">Gateway listesi yüklenemedi.</p>
      ) : (
        <DataTable
          columns={columns}
          data={gateways}
          emptyMessage="Henüz gateway kaydı yok."
          searchPlaceholder="Gateway ara..."
          enableSelection
          toolbarActions={
            <Button
              onClick={() => { setEditGateway(null); setFormOpen(true); }}
              disabled={!canManage} title={!canManage ? NO_PERMISSION_HINT : undefined}
            >
              <Plus className="h-4 w-4" /> Yeni Gateway
            </Button>
          }
          bulkActions={!canManage ? undefined : (rows) => (
            <Button
              variant="destructive"
              onClick={() => setBulkDeleteIds(rows.map((r) => r._id))}
            >
              <Trash2 className="h-4 w-4" /> Sil
            </Button>
          )}
        />
      )}
      <GatewayFormSheet
        open={formOpen}
        onOpenChange={handleFormOpenChange}
        gateway={editGateway}
        loading={isSaving}
        onCreate={handleCreate}
        onUpdate={handleUpdate}
      />
      <ConfirmDialog
        open={deleteId !== null}
        onOpenChange={(open) => !open && setDeleteId(null)}
        title="Gateway'i sil"
        description="Bu gateway kalıcı olarak silinir."
        destructive
        confirmLabel="Sil"
        onConfirm={handleConfirmDelete}
      />
      <ConfirmDialog
        open={bulkDeleteIds !== null}
        onOpenChange={(open) => !open && setBulkDeleteIds(null)}
        title="Seçili gateway'leri sil"
        description={`${bulkDeleteIds?.length ?? 0} gateway kalıcı olarak silinir.`}
        destructive
        confirmLabel="Sil"
        onConfirm={handleConfirmBulkDelete}
      />
    </div>
  );
}
