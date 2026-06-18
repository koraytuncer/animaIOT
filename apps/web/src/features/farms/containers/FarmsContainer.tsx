import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { PageHeader } from '@/components/common/PageHeader';
import { DataTable } from '@/components/common/DataTable';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { useFarms, useCreateFarm, useUpdateFarm, useDeleteFarm } from '../hooks/useFarms';
import { useCities } from '@/features/cities/hooks/useCities';
import { createFarmColumns } from '../components/FarmColumns';
import { FarmFormDialog } from '../components/FarmFormDialog';
import type { Farm } from '../types/farmTypes';
import type { FarmFormValues } from '../schemas/farmSchema';

export function FarmsContainer() {
  const { t } = useTranslation('farms');
  const { data: farms = [], isError } = useFarms();
  const { data: cityTaxonomy } = useCities();
  const createFarm = useCreateFarm();
  const updateFarm = useUpdateFarm();
  const deleteFarm = useDeleteFarm();
  const [formOpen, setFormOpen] = useState(false);
  const [editFarm, setEditFarm] = useState<Farm | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const isSaving = createFarm.isPending || updateFarm.isPending;

  function handleFormOpenChange(open: boolean) {
    setFormOpen(open);
    if (!open) setEditFarm(null);
  }

  function handleCreate(values: FarmFormValues) {
    createFarm.mutate(values, { onSuccess: () => handleFormOpenChange(false) });
  }

  function handleUpdate(values: FarmFormValues) {
    if (!editFarm) return;
    updateFarm.mutate(
      { id: editFarm._id, input: values },
      { onSuccess: () => handleFormOpenChange(false) },
    );
  }

  function handleConfirmDelete() {
    if (!deleteId) return;
    deleteFarm.mutate(deleteId, { onSuccess: () => setDeleteId(null) });
  }

  const columns = createFarmColumns({
    cityTaxonomy,
    onEdit: (farm) => {
      setEditFarm(farm);
      setFormOpen(true);
    },
    onDelete: setDeleteId,
  });

  return (
    <div className="p-8">
      <PageHeader
        title={t('title')}
        description={t('description')}
        action={
          <FarmFormDialog
            open={formOpen}
            onOpenChange={handleFormOpenChange}
            farm={editFarm}
            loading={isSaving}
            onCreateOpen={() => setEditFarm(null)}
            onCreate={handleCreate}
            onUpdate={handleUpdate}
          />
        }
      />
      {isError ? (
        <p className="text-destructive">{t('common:status.unexpectedError')}</p>
      ) : (
        <DataTable columns={columns} data={farms} emptyMessage={t('empty')} />
      )}
      <ConfirmDialog
        open={deleteId !== null}
        onOpenChange={(open) => !open && setDeleteId(null)}
        title={t('deleteTitle')}
        description={t('deleteDescription')}
        destructive
        confirmLabel={t('common:actions.delete')}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
