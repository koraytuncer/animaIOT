import type { ColumnDef } from '@tanstack/react-table';
import { TableRowActions } from '@repo/ui';
import type { AdminTicket } from '../types/ticketTypes';
import { TicketStatusBadge } from './TicketStatusBadge';
import { TicketPriorityBadge } from './TicketPriorityBadge';

interface TicketColumnsDeps {
  onRespond: (ticket: AdminTicket) => void;
}

export function createTicketColumns({
  onRespond,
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
      id: 'firma',
      header: 'Firma',
      cell: ({ row }) => row.original.firmaId?.name ?? '—',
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
      cell: ({ row }) => new Date(row.original.createdAt).toLocaleDateString('tr-TR'),
    },
    {
      id: 'actions',
      header: '',
      cell: ({ row }) => (
        <TableRowActions onEdit={() => onRespond(row.original)} />
      ),
    },
  ];
}
