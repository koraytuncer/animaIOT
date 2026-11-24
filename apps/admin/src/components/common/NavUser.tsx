import { useNavigate } from 'react-router-dom';
import { SidebarUserMenu } from '@repo/ui';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { ROUTES } from '@/routes/paths';

/** Sidebar altındaki kullanıcı kutusu — ortak `SidebarUserMenu` üzerine admin metinleri. */
export function NavUser() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  if (!user) return null;

  async function handleLogout() {
    await logout();
    navigate(ROUTES.login, { replace: true });
  }

  return (
    <SidebarUserMenu
      name={`${user.firstName} ${user.lastName}`}
      email={user.email}
      account={{ label: 'Hesabım', onSelect: () => navigate(ROUTES.account) }}
      logout={{ label: 'Çıkış Yap', onSelect: () => void handleLogout() }}
    />
  );
}
