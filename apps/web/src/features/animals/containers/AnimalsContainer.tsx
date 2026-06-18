import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { PageHeader } from '@/components/common/PageHeader';
import { PAGE_META } from '@/components/common/pageMeta';
import { DataTable } from '@/components/common/DataTable';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { useFarms } from '@/features/farms/hooks/useFarms';
import {
  useAnimals,
  useCreateAnimal,
  useUpdateAnimal,
  useDeleteAnimal,
} from '../hooks/useAnimals';
import { createAnimalColumns } from '../components/AnimalColumns';
import { AnimalFormDialog } from '../components/AnimalFormDialog';
import type { Animal } from '../types/animalTypes';
import { useAnimalTaxonomy } from '../hooks/useAnimalTaxonomy';
import { useActiveFarmScope } from '@/hooks/useActiveFarmScope';

import type { AnimalCreateValues, AnimalUpdateValues } from '../schemas/animalSchema';

export function AnimalsContainer() {
  const navigate = useNavigate();
  const { t } = useTranslation('animals');
  const { activeFarmId, farmId, queryOptions, hydrated } = useActiveFarmScope();
  const { data: taxonomy } = useAnimalTaxonomy();
  const { data: animals = [], isError } = useAnimals(farmId, queryOptions);
  const { data: farms = [] } = useFarms();
  const activeFarm = farms.find((farm) => farm._id === activeFarmId);
  const createAnimal = useCreateAnimal();
  const updateAnimal = useUpdateAnimal();
  const deleteAnimal = useDeleteAnimal();
  const [formOpen, setFormOpen] = useState(false);
  const [editAnimal, setEditAnimal] = useState<Animal | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const farmName = (farmId: string) => farms.find((f) => f._id === farmId)?.name ?? '-';
  const isSaving = createAnimal.isPending || updateAnimal.isPending;

  function handleFormOpenChange(open: boolean) {
    setFormOpen(open);
    if (!open) setEditAnimal(null);
  }

  function handleCreate(values: AnimalCreateValues) {
    if (!activeFarmId) return;
    createAnimal.mutate(
      { ...values, farmId: activeFarmId },
      { onSuccess: () => handleFormOpenChange(false) },
    );
  }

  function handleUpdate(values: AnimalUpdateValues) {
    if (!editAnimal) return;
    updateAnimal.mutate(
      { id: editAnimal._id, input: values },
      { onSuccess: () => handleFormOpenChange(false) },
    );
  }

  function handleConfirmDelete() {
    if (!deleteId) return;
    deleteAnimal.mutate(deleteId, { onSuccess: () => setDeleteId(null) });
  }

  const columns = taxonomy
    ? createAnimalColumns({
        t,
        taxonomy,
        farmName,
        onDetail: (id) => navigate(`/animals/${id}`),
        onEdit: (animal) => {
          setEditAnimal(animal);
          setFormOpen(true);
        },
        onDelete: setDeleteId,
      })
    : [];

  if (!taxonomy) {
    return (
      <div className="p-8">
        <PageHeader
          title={PAGE_META.animals.title}
          description={PAGE_META.animals.description}
        />
        <p className="text-muted-foreground">{t('taxonomyLoading')}</p>
      </div>
    );
  }

  return (
    <div className="p-8">
      <PageHeader
        title={PAGE_META.animals.title}
        subtitle={activeFarm?.name}
        description={PAGE_META.animals.description}
        action={
          activeFarmId ? (
            <AnimalFormDialog
              open={formOpen}
              onOpenChange={handleFormOpenChange}
              taxonomy={taxonomy}
              animal={editAnimal}
              loading={isSaving}
              onCreateOpen={() => setEditAnimal(null)}
              onCreate={handleCreate}
              onUpdate={handleUpdate}
            />
          ) : null
        }
      />
      {!hydrated ? (
        <p className="text-muted-foreground">{t('common:status.loading')}</p>
      ) : isError ? (
        <p className="text-destructive">{t('common:status.unexpectedError')}</p>
      ) : !activeFarmId ? (
        <p className="text-muted-foreground">{t('farms:selectFarm')}</p>
      ) : (
        <DataTable columns={columns} data={animals} emptyMessage={t('empty')} />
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
