import type { ColumnDef } from '@tanstack/react-table';
import { TableRowActions } from '@/components/common/TableRowActions';
import type { Farm } from '../types/farmTypes';

interface FarmColumnsDeps {
  onEdit: (farm: Farm) => void;
  onDelete: (id: string) => void;
}

export function createFarmColumns({ onEdit, onDelete }: FarmColumnsDeps): ColumnDef<Farm>[] {
  return [
    {
      accessorKey: 'name',
      header: 'Ad',
      cell: ({ row }) => <span className="font-medium">{row.original.name}</span>,
    },
    {
      accessorKey: 'city',
      header: 'Şehir',
      cell: ({ row }) => row.original.city || '-',
    },
    {
      id: 'actions',
      header: 'İşlemler',
      cell: ({ row }) => (
        <TableRowActions
          onEdit={() => onEdit(row.original)}
          onDelete={() => onDelete(row.original._id)}
        />
      ),
    },
  ];
}
