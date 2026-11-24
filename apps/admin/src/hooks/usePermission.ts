import { AdminRole } from '@repo/types';
import { useAuthStore } from '@/store/authStore';

/** Yetki seviyeleri — backend `@MinAdminRole` politikasıyla aynı. */
export type PermissionLevel = 'manage' | 'tickets' | 'superadmin';

const MANAGE_ROLES: readonly AdminRole[] = [AdminRole.Admin, AdminRole.SuperAdmin];
const TICKET_ROLES: readonly AdminRole[] = [AdminRole.Support, AdminRole.Admin, AdminRole.SuperAdmin];

/** Bu işlem için yetki yok — pasif buton tooltip'i. */
export const NO_PERMISSION_HINT = 'Bu işlem için yetkiniz yok';

/** Rolün verilen seviyeyi karşılayıp karşılamadığını döner (hook dışı kullanım için). */
export function hasPermission(role: AdminRole | undefined, level: PermissionLevel): boolean {
  if (!role) return false;
  if (level === 'superadmin') return role === AdminRole.SuperAdmin;
  if (level === 'tickets') return TICKET_ROLES.includes(role);
  return MANAGE_ROLES.includes(role);
}

/**
 * Admin alt rol yetkileri:
 * - observer: yalnızca okur
 * - support: yalnızca destek taleplerini yönetir
 * - admin / superadmin: tüm yönetim işlemleri; ekip yönetimi yalnızca superadmin
 * Arayüz kontrolü kolaylık içindir — asıl denetim backend'dedir.
 */
export function usePermission() {
  const role = useAuthStore((s) => s.profile?.role);

  return {
    role,
    canManage: hasPermission(role, 'manage'),
    canManageTickets: hasPermission(role, 'tickets'),
    isSuperAdmin: hasPermission(role, 'superadmin'),
  };
}
