import type { ColumnDef } from '@tanstack/react-table';
import { Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { AnimalStatusBadge } from './AnimalStatusBadge';
import type { Animal } from '../types/animalTypes';

interface AnimalColumnsDeps {
  farmName: (farmId: string) => string;
  onDelete: (id: string) => void;
}

export function createAnimalColumns({ farmName, onDelete }: AnimalColumnsDeps): ColumnDef<Animal>[] {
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
      id: 'speciesBreed',
      header: 'Tür / Irk',
      cell: ({ row }) =>
        [row.original.species, row.original.breed].filter(Boolean).join(' / ') || '-',
    },
    {
      accessorKey: 'status',
      header: 'Durum',
      cell: ({ row }) => <AnimalStatusBadge status={row.original.status} />,
    },
    {
      id: 'actions',
      header: '',
      cell: ({ row }) => (
        <Button variant="ghost" size="icon" onClick={() => onDelete(row.original._id)}>
          <Trash2 className="h-4 w-4 text-red-500" />
        </Button>
      ),
    },
  ];
}
