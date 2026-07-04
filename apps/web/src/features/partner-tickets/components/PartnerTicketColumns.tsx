import type { ColumnDef } from '@tanstack/react-table';
import { TableRowActions } from '@repo/ui';
import type { TFunction } from 'i18next';
import type { PartnerTicket } from '../types/ticketTypes';
import { TicketStatusBadge } from './TicketStatusBadge';
import { TicketPriorityBadge } from './TicketPriorityBadge';

interface PartnerTicketColumnsDeps {
  onDetail: (ticket: PartnerTicket) => void;
  t: TFunction;
}

export function createPartnerTicketColumns({
  onDetail,
  t,
}: PartnerTicketColumnsDeps): ColumnDef<PartnerTicket>[] {
  return [
    {
      accessorKey: 'subject',
      header: t('subject'),
      cell: ({ row }) => <span className="font-medium">{row.original.subject}</span>,
    },
    {
      id: 'device',
      header: t('device'),
      cell: ({ row }) => row.original.deviceId?.deviceCode ?? '—',
    },
    {
      accessorKey: 'priority',
      header: t('priorityLabel'),
      cell: ({ row }) => <TicketPriorityBadge priority={row.original.priority} />,
    },
    {
      accessorKey: 'status',
      header: t('statusLabel'),
      cell: ({ row }) => <TicketStatusBadge status={row.original.status} />,
    },
    {
      accessorKey: 'createdAt',
      header: t('createdAt'),
      cell: ({ row }) => new Date(row.original.createdAt).toLocaleDateString(),
    },
    {
      id: 'actions',
      header: '',
      meta: { headerClassName: 'text-right', cellClassName: 'text-right' },
      cell: ({ row }) => <TableRowActions onDetail={() => onDetail(row.original)} />,
    },
  ];
}
