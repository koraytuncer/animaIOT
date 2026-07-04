import type { ColumnDef } from '@tanstack/react-table';
import { TableRowActions, Badge } from '@repo/ui';
import type { Webhook } from '../types/integrationTypes';

interface WebhookColumnsDeps {
  onDetail?: (webhook: Webhook) => void;
  onEdit?: (webhook: Webhook) => void;
  onDelete?: (id: string) => void;
}

export function createWebhookColumns({
  onDetail,
  onEdit,
  onDelete,
}: WebhookColumnsDeps): ColumnDef<Webhook>[] {
  return [
    {
      accessorKey: 'name',
      header: 'Webhook Adı',
      cell: ({ row }) => <span className="font-medium">{row.original.name}</span>,
    },
    {
      accessorKey: 'url',
      header: 'URL',
      cell: ({ row }) => (
        <span className="max-w-[200px] truncate font-mono text-xs">
          {row.original.url}
        </span>
      ),
    },
    {
      id: 'events',
      header: 'Event Sayısı',
      cell: ({ row }) => (
        <Badge variant="secondary">{row.original.events.length} event</Badge>
      ),
    },
    {
      accessorKey: 'isActive',
      header: 'Durum',
      cell: ({ row }) => (
        <span className={row.original.isActive ? 'text-green-600' : 'text-muted-foreground'}>
          {row.original.isActive ? 'Aktif' : 'Pasif'}
        </span>
      ),
    },
    {
      id: 'scope',
      header: 'Kapsam',
      cell: ({ row }) => row.original.partnerName ?? 'Global',
    },
    {
      id: 'actions',
      header: 'İşlemler',
      meta: { headerClassName: 'text-right', cellClassName: 'text-right' },
      cell: ({ row }) => (
        <TableRowActions
          onDetail={onDetail ? () => onDetail(row.original) : undefined}
          onEdit={onEdit ? () => onEdit(row.original) : undefined}
          onDelete={onDelete ? () => onDelete(row.original._id) : undefined}
        />
      ),
    },
  ];
}
