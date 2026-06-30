import type { ColumnDef } from '@tanstack/react-table';
import { TableRowActions } from '@repo/ui';
import type { FirmaListItem } from '../types/firmTypes';
import { FirmaStatusBadge } from './FirmaStatusBadge';

interface FirmColumnsDeps {
  onDetail: (id: string) => void;
  onEdit: (firm: FirmaListItem) => void;
}

export function createFirmColumns({ onDetail, onEdit }: FirmColumnsDeps): ColumnDef<FirmaListItem>[] {
  return [
    {
      accessorKey: 'name',
      header: 'Firma',
      cell: ({ row }) => <span className="font-medium">{row.original.name}</span>,
    },
    {
      accessorKey: 'email',
      header: 'E-posta',
    },
    {
      accessorKey: 'status',
      header: 'Durum',
      cell: ({ row }) => <FirmaStatusBadge status={row.original.status} />,
    },
    {
      accessorKey: 'deviceCount',
      header: 'Cihaz',
      cell: ({ row }) => row.original.deviceCount,
    },
    {
      id: 'actions',
      header: 'İşlemler',
      meta: { headerClassName: 'text-right', cellClassName: 'text-right' },
      cell: ({ row }) => (
        <TableRowActions
          onDetail={() => onDetail(row.original._id)}
          onEdit={() => onEdit(row.original)}
        />
      ),
    },
  ];
}
