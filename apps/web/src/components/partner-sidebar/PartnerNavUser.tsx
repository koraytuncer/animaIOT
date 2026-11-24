import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { SidebarUserMenu } from '@repo/ui';
import { usePartnerAuth } from '@/features/partner-auth/hooks/usePartnerAuth';
import { useLanguage } from '@/core/i18n/useLanguage';
import type { LanguageCode } from '@/core/i18n/config';
import { PARTNER_ROUTES } from '@/routes/paths';

/** Partner sidebar alt kutusu — ortak `SidebarUserMenu` üzerine partner metinleri. */
export function PartnerNavUser() {
  const { partner, logout } = usePartnerAuth();
  const navigate = useNavigate();
  const { t } = useTranslation(['partner', 'common']);
  const { current, languages, changeLanguage } = useLanguage();

  if (!partner) return null;

  async function handleLogout() {
    await logout();
    navigate(PARTNER_ROUTES.login, { replace: true });
  }

  return (
    <SidebarUserMenu
      name={partner.name}
      email={partner.email}
      account={{ label: t('nav.account'), onSelect: () => navigate(PARTNER_ROUTES.settings) }}
      language={{
        label: t('common:language.label'),
        current,
        options: languages,
        onChange: (code) => void changeLanguage(code as LanguageCode),
      }}
      logout={{ label: t('common:actions.logout'), onSelect: () => void handleLogout() }}
    />
  );
}
