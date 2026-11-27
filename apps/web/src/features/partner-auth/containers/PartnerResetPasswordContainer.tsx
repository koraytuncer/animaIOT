import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft } from 'lucide-react';
import { RESET_PASSWORD_TOKEN_PARAM, type ResetPasswordInput } from '@repo/types';
import { Button, ResetPasswordForm } from '@repo/ui';
import { usePartnerResetPassword } from '../hooks/usePartnerAuthMutations';
import { PARTNER_ROUTES } from '@/routes/paths';

/** E-postadaki sıfırlama bağlantısının açtığı sayfa (`/partner/reset-password?token=...`) — partner (company) hesapları. */
export function PartnerResetPasswordContainer() {
  const { t } = useTranslation('partner');
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { mutateAsync, isPending } = usePartnerResetPassword();

  async function handleSubmit(input: ResetPasswordInput) {
    await mutateAsync(input);
    // Başarı mesajı merkezî bildirimle gösterilir; yeni şifreyle giriş yapılır.
    navigate(PARTNER_ROUTES.login, { replace: true });
  }

  return (
    <ResetPasswordForm
      token={params.get(RESET_PASSWORD_TOKEN_PARAM)}
      loading={isPending}
      onSubmit={handleSubmit}
      requestNewLink={
        <Button asChild variant="outline" className="w-full">
          <Link to={PARTNER_ROUTES.forgotPassword}>{t('auth.requestNewLink')}</Link>
        </Button>
      }
      footer={
        <p className="text-center text-sm text-muted-foreground">
          <Link
            to={PARTNER_ROUTES.login}
            className="inline-flex items-center gap-1 font-medium underline underline-offset-4"
          >
            <ArrowLeft className="h-3 w-3" />
            {t('auth.backToLogin')}
          </Link>
        </p>
      }
    />
  );
}
