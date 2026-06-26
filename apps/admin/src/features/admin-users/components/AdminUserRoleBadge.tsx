import { Badge } from '@repo/ui';
import type { AdminRole } from '@repo/types';
import { ADMIN_ROLE_LABEL } from '@/lib/labels';

const VARIANT: Record<AdminRole, 'default' | 'secondary' | 'destructive'> = {
  superadmin: 'destructive',
  admin: 'default',
  support: 'secondary',
  observer: 'secondary',
};

export function AdminUserRoleBadge({ role }: { role: AdminRole }) {
  return <Badge variant={VARIANT[role]}>{ADMIN_ROLE_LABEL[role]}</Badge>;
}
