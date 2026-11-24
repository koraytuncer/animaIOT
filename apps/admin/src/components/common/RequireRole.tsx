import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { hasPermission, type PermissionLevel } from '@/hooks/usePermission';
import { ROUTES } from '@/routes/paths';
import { useAuthStore } from '@/store/authStore';

interface RequireRoleProps {
  level: PermissionLevel;
  children: ReactNode;
}

/** Rolü yetmeyen yöneticiyi ana sayfaya döndürür — yalnızca yönetim rolüne açık sayfalar için. */
export function RequireRole({ level, children }: RequireRoleProps) {
  const role = useAuthStore((s) => s.profile?.role);

  if (!hasPermission(role, level)) return <Navigate to={ROUTES.home} replace />;
  return <>{children}</>;
}
