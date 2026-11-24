import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { SidebarUserMenu } from '@repo/ui';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useLanguage } from '@/core/i18n/useLanguage';
import type { LanguageCode } from '@/core/i18n/config';
import { ROUTES } from '@/routes/paths';

/** Sidebar altındaki kullanıcı kutusu — ortak `SidebarUserMenu` üzerine çiftçi paneli metinleri. */
export function NavUser() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { t } = useTranslation(['common', 'auth']);
  const { current, languages, changeLanguage } = useLanguage();

  if (!user) return null;

  async function handleLogout() {
    // Oturum kapanırken aktif çiftlik seçimi ve sorgu önbelleği de temizlenir (bkz. core/api/session).
    await logout();
    navigate(ROUTES.login, { replace: true });
  }

  return (
    <SidebarUserMenu
      name={`${user.firstName} ${user.lastName}`}
      email={user.email}
      account={{ label: t('auth:settings.title'), onSelect: () => navigate(ROUTES.settings) }}
      language={{
        label: t('language.label'),
        current,
        options: languages,
        onChange: (code) => void changeLanguage(code as LanguageCode),
      }}
      logout={{ label: t('actions.logout'), onSelect: () => void handleLogout() }}
    />
  );
}
