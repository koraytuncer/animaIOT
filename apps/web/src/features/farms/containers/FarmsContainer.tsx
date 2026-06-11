import { useState } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { DataTable } from '@/components/common/DataTable';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { useFarms, useCreateFarm, useDeleteFarm } from '../hooks/useFarms';
import { createFarmColumns } from '../components/FarmColumns';
import { FarmFormDialog } from '../components/FarmFormDialog';
import type { FarmFormValues } from '../schemas/farmSchema';

export function FarmsContainer() {
  const { data: farms = [] } = useFarms();
  const createFarm = useCreateFarm();
  const deleteFarm = useDeleteFarm();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  function handleCreate(values: FarmFormValues) {
    createFarm.mutate(values, { onSuccess: () => setDialogOpen(false) });
  }

  function handleConfirmDelete() {
    if (!deleteId) return;
    deleteFarm.mutate(deleteId, { onSuccess: () => setDeleteId(null) });
  }

  const columns = createFarmColumns(setDeleteId);

  return (
    <div className="p-8">
      <PageHeader
        title="Çiftlikler"
        action={
          <FarmFormDialog
            open={dialogOpen}
            onOpenChange={setDialogOpen}
            loading={createFarm.isPending}
            onSubmit={handleCreate}
          />
        }
      />
      <DataTable columns={columns} data={farms} emptyMessage="Henüz çiftlik yok" />
      <ConfirmDialog
        open={deleteId !== null}
        onOpenChange={(open) => !open && setDeleteId(null)}
        title="Çiftliği sil"
        description="Bu çiftliği silmek istediğinize emin misiniz?"
        destructive
        confirmLabel="Sil"
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
