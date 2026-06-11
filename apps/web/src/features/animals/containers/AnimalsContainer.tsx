import { useState } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { DataTable } from '@/components/common/DataTable';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { useFarms } from '@/features/farms/hooks/useFarms';
import { useAnimals, useCreateAnimal, useDeleteAnimal } from '../hooks/useAnimals';
import { createAnimalColumns } from '../components/AnimalColumns';
import { AnimalFormDialog } from '../components/AnimalFormDialog';
import type { AnimalFormValues } from '../schemas/animalSchema';

export function AnimalsContainer() {
  const { data: animals = [] } = useAnimals();
  const { data: farms = [] } = useFarms();
  const createAnimal = useCreateAnimal();
  const deleteAnimal = useDeleteAnimal();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const farmName = (farmId: string) => farms.find((f) => f._id === farmId)?.name ?? '-';

  function handleCreate(values: AnimalFormValues) {
    createAnimal.mutate(values, { onSuccess: () => setDialogOpen(false) });
  }

  function handleConfirmDelete() {
    if (!deleteId) return;
    deleteAnimal.mutate(deleteId, { onSuccess: () => setDeleteId(null) });
  }

  const columns = createAnimalColumns({ farmName, onDelete: setDeleteId });

  return (
    <div className="p-8">
      <PageHeader
        title="Hayvanlar"
        action={
          <AnimalFormDialog
            open={dialogOpen}
            onOpenChange={setDialogOpen}
            farms={farms}
            loading={createAnimal.isPending}
            onSubmit={handleCreate}
          />
        }
      />
      <DataTable columns={columns} data={animals} emptyMessage="Henüz hayvan yok" />
      <ConfirmDialog
        open={deleteId !== null}
        onOpenChange={(open) => !open && setDeleteId(null)}
        title="Hayvanı sil"
        description="Bu hayvanı silmek istediğinize emin misiniz?"
        destructive
        confirmLabel="Sil"
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
