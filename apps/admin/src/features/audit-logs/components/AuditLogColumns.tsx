import type { ColumnDef } from '@tanstack/react-table';
import type { AuditLog } from '../types/auditLogTypes';
import { AUDIT_ACTION_LABEL } from '@/lib/labels';
import { Badge } from '@repo/ui';
import { formatDateTime } from '@/lib/date';

export function createAuditLogColumns(): ColumnDef<AuditLog>[] {
  return [
    {
      accessorKey: 'createdAt',
      header: 'Tarih',
      cell: ({ row }) => (
        <span className="text-muted-foreground text-sm">
          {formatDateTime(row.original.createdAt)}
        </span>
      ),
    },
    {
      accessorKey: 'adminUserName',
      header: 'Kullanici',
      cell: ({ row }) => <span className="font-medium">{row.original.adminUserName}</span>,
    },
    {
      accessorKey: 'action',
      header: 'Islem',
      cell: ({ row }) => (
        <Badge variant="secondary">
          {AUDIT_ACTION_LABEL[row.original.action] ?? row.original.action}
        </Badge>
      ),
    },
    {
      accessorKey: 'targetEntity',
      header: 'Hedef',
      cell: ({ row }) => row.original.targetEntity,
    },
    {
      accessorKey: 'targetLabel',
      header: 'Hedef Adi',
      cell: ({ row }) => row.original.targetLabel ?? '—',
    },
    {
      accessorKey: 'ipAddress',
      header: 'IP Adresi',
      cell: ({ row }) => (
        <span className="font-mono text-xs">{row.original.ipAddress ?? '—'}</span>
      ),
    },
  ];
}
