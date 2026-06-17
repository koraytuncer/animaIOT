import type { ColumnDef } from '@tanstack/react-table';
import { TableRowActions } from '@/components/common/TableRowActions';
import { AnimalStatusBadge } from './AnimalStatusBadge';
import type { AnimalTaxonomy } from '../types/animalTaxonomyTypes';
import { findLabel, formatTypeLabel } from '../types/animalTaxonomyTypes';
import type { Animal } from '../types/animalTypes';

interface AnimalColumnsDeps {
  taxonomy: AnimalTaxonomy;
  farmName: (farmId: string) => string;
  onDetail: (id: string) => void;
  onEdit: (animal: Animal) => void;
  onDelete: (id: string) => void;
}

export function createAnimalColumns({
  taxonomy,
  farmName,
  onDetail,
  onEdit,
  onDelete,
}: AnimalColumnsDeps): ColumnDef<Animal>[] {
  return [
    {
      accessorKey: 'earTag',
      header: 'Küpe No',
      cell: ({ row }) => <span className="font-medium">{row.original.earTag}</span>,
    },
    {
      accessorKey: 'name',
      header: 'İsim',
      cell: ({ row }) => row.original.name || '-',
    },
    {
      id: 'farm',
      header: 'Çiftlik',
      cell: ({ row }) => farmName(row.original.farmId),
    },
    {
      id: 'type',
      header: 'Tip',
      cell: ({ row }) => formatTypeLabel(taxonomy, row.original.animalType),
    },
    {
      id: 'breed',
      header: 'Irk',
      cell: ({ row }) => {
        const breeds = taxonomy.types.flatMap((t) => t.breeds);
        return findLabel(breeds, row.original.breed);
      },
    },
    {
      id: 'gender',
      header: 'Cinsiyet',
      cell: ({ row }) => findLabel(taxonomy.genders, row.original.gender),
    },
    {
      accessorKey: 'status',
      header: 'Durum',
      cell: ({ row }) => <AnimalStatusBadge status={row.original.status} />,
    },
    {
      id: 'actions',
      header: 'İşlemler',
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
