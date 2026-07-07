import type { TFunction } from 'i18next';
import type { ColumnDef } from '@tanstack/react-table';
import { TableRowActions } from '@repo/ui';
import { AnimalStatusBadge } from './AnimalStatusBadge';
import type { AnimalTaxonomy } from '../types/animalTaxonomyTypes';
import { findLabel } from '../types/animalTaxonomyTypes';
import type { Animal } from '../types/animalTypes';
import { getAnimalTypeLabel, getGenderLabel } from '../utils/labels';

interface AnimalColumnsDeps {
  t: TFunction;
  taxonomy: AnimalTaxonomy;
  farmName?: (farmId: string) => string;
  showFarmColumn?: boolean;
  onDetail: (id: string) => void;
  onEdit: (animal: Animal) => void;
  onDelete: (id: string) => void;
}

export function createAnimalColumns({
  t,
  taxonomy,
  farmName,
  showFarmColumn = false,
  onDetail,
  onEdit,
  onDelete,
}: AnimalColumnsDeps): ColumnDef<Animal>[] {
  return [
    {
      accessorKey: 'earTag',
      header: t('earTag'),
      cell: ({ row }) => <span className="font-medium">{row.original.earTag}</span>,
    },
    {
      accessorKey: 'name',
      header: t('name'),
      cell: ({ row }) => row.original.name || '-',
    },
    ...(showFarmColumn && farmName
      ? [
          {
            id: 'farm',
            header: t('farm'),
            cell: ({ row }: { row: { original: Animal } }) => farmName(row.original.farmId),
          } satisfies ColumnDef<Animal>,
        ]
      : []),
    {
      id: 'type',
      header: t('animalType'),
      cell: ({ row }) => getAnimalTypeLabel(row.original.animalType),
    },
    {
      id: 'breed',
      header: t('breed'),
      cell: ({ row }) => {
        const breeds = taxonomy.types.flatMap((t) => t.breeds);
        return findLabel(breeds, row.original.breed);
      },
    },
    {
      id: 'gender',
      header: t('gender'),
      cell: ({ row }) => getGenderLabel(row.original.gender),
    },
    {
      accessorKey: 'status',
      header: t('statusLabel'),
      cell: ({ row }) => <AnimalStatusBadge status={row.original.status} />,
    },
    {
      id: 'actions',
      header: t('common:table.actions'),
      meta: { headerClassName: 'text-right', cellClassName: 'text-right' },
      cell: ({ row }) => (
        <TableRowActions
          onDetail={() => onDetail(row.original._id)}
          onEdit={() => onEdit(row.original)}
          onDelete={() => onDelete(row.original._id)}
        />
      ),
    },
  ];
}
