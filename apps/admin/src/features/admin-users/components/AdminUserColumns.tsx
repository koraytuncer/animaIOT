import type { ColumnDef } from '@tanstack/react-table';
import { TableRowActions } from '@repo/ui';
import type { AdminUser } from '../types/adminUserTypes';
import { AdminUserRoleBadge } from './AdminUserRoleBadge';
import { formatDateTime } from '@/lib/date';

interface AdminUserColumnsDeps {
  onEdit?: (user: AdminUser) => void;
  onDelete?: (id: string) => void;
  currentUserId?: string;
}

export function createAdminUserColumns({
  onEdit,
  onDelete,
  currentUserId,
}: AdminUserColumnsDeps): ColumnDef<AdminUser>[] {
  return [
    {
      id: 'name',
      header: 'Ad Soyad',
      cell: ({ row }) => (
        <span className="font-medium">
          {row.original.firstName} {row.original.lastName}
        </span>
      ),
    },
    {
      accessorKey: 'email',
      header: 'E-posta',
    },
    {
      accessorKey: 'role',
      header: 'Rol',
      cell: ({ row }) => <AdminUserRoleBadge role={row.original.role} />,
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
      accessorKey: 'lastLoginAt',
      header: 'Son Giris',
      cell: ({ row }) =>
        row.original.lastLoginAt ? formatDateTime(row.original.lastLoginAt) : '—',
    },
    {
      id: 'actions',
      header: 'Islemler',
      meta: { headerClassName: 'text-right', cellClassName: 'text-right' },
      cell: ({ row }) => {
        const isSelf = row.original._id === currentUserId;
        return (
          <TableRowActions
            onEdit={onEdit ? () => onEdit(row.original) : undefined}
            onDelete={onDelete && !isSelf ? () => onDelete(row.original._id) : undefined}
          />
        );
      },
    },
  ];
}
