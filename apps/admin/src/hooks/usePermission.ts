import { AdminRole } from '@repo/types';
import { useAuthStore } from '@/store/authStore';

/** Yikici/dagitim aksiyonlari icin yetki kontrolu — backend RolesGuard ile ayni politika. */
export function usePermission() {
  const role = useAuthStore((s) => s.user?.role);
  const canManage = role === AdminRole.Admin || role === AdminRole.SuperAdmin;
  const isSuperAdmin = role === AdminRole.SuperAdmin;

  return { role, canManage, isSuperAdmin };
}
