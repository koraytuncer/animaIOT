import type { ColumnDef } from '@tanstack/react-table';
import { Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { Farm } from '../types/farmTypes';

export function createFarmColumns(onDelete: (id: string) => void): ColumnDef<Farm>[] {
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
      header: '',
      cell: ({ row }) => (
        <Button variant="ghost" size="icon" onClick={() => onDelete(row.original._id)}>
          <Trash2 className="h-4 w-4 text-red-500" />
        </Button>
      ),
    },
  ];
}
