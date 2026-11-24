import { useState } from 'react';
import { NO_PERMISSION_HINT, usePermission } from '@/hooks/usePermission';
import { Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { PAGE_HEADERS } from '@/lib/adminCopy';
import { PageHeader, DataTable, ConfirmDialog, Button } from '@repo/ui';
import { createWebhookColumns } from '../components/WebhookColumns';
import { WebhookFormSheet } from '../components/WebhookFormSheet';
import {
  useWebhooks,
  useCreateWebhook,
  useUpdateWebhook,
  useDeleteWebhook,
} from '../hooks/useIntegrations';
import type { Webhook } from '../types/integrationTypes';
import type { WebhookCreateInput } from '../schemas/integrationSchema';
import { integrationDetailPath } from '@/routes/paths';

export function IntegrationsContainer() {
  // Yazma işlemleri yalnızca admin/superadmin rolüne açık (observer ve support salt okur).
  const { canManage } = usePermission();
  const navigate = useNavigate();
  const { data: webhooks = [], isError } = useWebhooks();
  const createWebhook = useCreateWebhook();
  const updateWebhook = useUpdateWebhook();
  const deleteWebhook = useDeleteWebhook();

  const [formOpen, setFormOpen] = useState(false);
  const [editWebhook, setEditWebhook] = useState<Webhook | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const isSaving = createWebhook.isPending || updateWebhook.isPending;

  function handleFormOpenChange(open: boolean) {
    setFormOpen(open);
    if (!open) setEditWebhook(null);
  }

  function handleCreate(values: WebhookCreateInput) {
    createWebhook.mutate(values, { onSuccess: () => handleFormOpenChange(false) });
  }

  function handleUpdate(values: WebhookCreateInput) {
    if (!editWebhook) return;
    updateWebhook.mutate(
      { id: editWebhook._id, input: values },
      { onSuccess: () => handleFormOpenChange(false) },
    );
  }

  function handleConfirmDelete() {
    if (!deleteId) return;
    deleteWebhook.mutate(deleteId, { onSuccess: () => setDeleteId(null) });
  }

  const columns = createWebhookColumns({
    onDetail: (wh) => navigate(integrationDetailPath(wh._id)),
    onEdit: canManage
      ? (wh) => {
      setEditWebhook(wh);
      setFormOpen(true);
    }
      : undefined,
    onDelete: canManage ? setDeleteId : undefined,
  });

  return (
    <div className="p-4 lg:p-6">
      <PageHeader
        title={PAGE_HEADERS.integrations}
        description="Webhook'ları yönetin ve teslimat loglarını izleyin."
      />
      {isError ? (
        <p className="text-destructive">Webhook listesi yüklenemedi.</p>
      ) : (
        <DataTable
          columns={columns}
          data={webhooks}
          emptyMessage="Henüz webhook kaydı yok."
          searchPlaceholder="Webhook ara..."
          toolbarActions={
            <Button
              onClick={() => { setEditWebhook(null); setFormOpen(true); }}
              disabled={!canManage} title={!canManage ? NO_PERMISSION_HINT : undefined}
            >
              <Plus className="h-4 w-4" /> Yeni Webhook
            </Button>
          }
        />
      )}
      <WebhookFormSheet
        open={formOpen}
        onOpenChange={handleFormOpenChange}
        webhook={editWebhook}
        loading={isSaving}
        onCreate={handleCreate}
        onUpdate={handleUpdate}
      />
      <ConfirmDialog
        open={deleteId !== null}
        onOpenChange={(open) => !open && setDeleteId(null)}
        title="Webhook'u sil"
        description="Bu webhook kalıcı olarak silinir."
        destructive
        confirmLabel="Sil"
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
