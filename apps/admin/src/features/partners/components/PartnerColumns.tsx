import type { ColumnDef } from '@tanstack/react-table';
import { TableRowActions } from '@repo/ui';
import type { PartnerListItem } from '../types/partnerTypes';
import { PartnerStatusBadge } from './PartnerStatusBadge';

interface PartnerColumnsDeps {
  onDetail: (id: string) => void;
  onEdit: (partner: PartnerListItem) => void;
}

export function createPartnerColumns({ onDetail, onEdit }: PartnerColumnsDeps): ColumnDef<PartnerListItem>[] {
  return [
    {
      accessorKey: 'name',
      header: 'Partner',
      cell: ({ row }) => <span className="font-medium">{row.original.name}</span>,
    },
    {
      accessorKey: 'email',
      header: 'E-posta',
    },
    {
      accessorKey: 'status',
      header: 'Durum',
      cell: ({ row }) => <PartnerStatusBadge status={row.original.status} />,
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
