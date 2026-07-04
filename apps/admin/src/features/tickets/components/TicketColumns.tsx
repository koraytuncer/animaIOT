import type { ColumnDef } from '@tanstack/react-table';
import { TableRowActions } from '@repo/ui';
import type { AdminTicket } from '../types/ticketTypes';
import { TicketStatusBadge } from './TicketStatusBadge';
import { TicketPriorityBadge } from './TicketPriorityBadge';
import { formatDate } from '@/lib/date';

interface TicketColumnsDeps {
  onDetail: (ticket: AdminTicket) => void;
}

export function createTicketColumns({
  onDetail,
}: TicketColumnsDeps): ColumnDef<AdminTicket>[] {
  return [
    {
      accessorKey: 'subject',
      header: 'Konu',
      cell: ({ row }) => (
        <span className="font-medium">{row.original.subject}</span>
      ),
    },
    {
      id: 'partner',
      header: 'Partner',
      cell: ({ row }) => row.original.partnerId?.name ?? '—',
    },
    {
      id: 'device',
      header: 'Cihaz',
      cell: ({ row }) => row.original.deviceId?.deviceCode ?? '—',
    },
    {
      accessorKey: 'priority',
      header: 'Öncelik',
      cell: ({ row }) => <TicketPriorityBadge priority={row.original.priority} />,
    },
    {
      accessorKey: 'status',
      header: 'Durum',
      cell: ({ row }) => <TicketStatusBadge status={row.original.status} />,
    },
    {
      accessorKey: 'createdAt',
      header: 'Tarih',
      cell: ({ row }) => formatDate(row.original.createdAt),
    },
    {
      id: 'actions',
      header: 'İşlemler',
      meta: { headerClassName: 'text-right', cellClassName: 'text-right' },
      cell: ({ row }) => (
        <TableRowActions onDetail={() => onDetail(row.original)} />
      ),
    },
  ];
}
