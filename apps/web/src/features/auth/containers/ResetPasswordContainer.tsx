import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft } from 'lucide-react';
import { RESET_PASSWORD_TOKEN_PARAM, type ResetPasswordInput } from '@repo/types';
import { Button, ResetPasswordForm } from '@repo/ui';
import { useResetPassword } from '../hooks/useAuthMutations';
import { ROUTES } from '@/routes/paths';

/** E-postadaki sıfırlama bağlantısının açtığı sayfa (`/reset-password?token=...`). */
export function ResetPasswordContainer() {
  const { t } = useTranslation('auth');
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { mutateAsync, isPending } = useResetPassword();

  async function handleSubmit(input: ResetPasswordInput) {
    await mutateAsync(input);
    // Başarı mesajı merkezî bildirimle gösterilir; yeni şifreyle giriş yapılır.
    navigate(ROUTES.login, { replace: true });
  }

  return (
    <ResetPasswordForm
      token={params.get(RESET_PASSWORD_TOKEN_PARAM)}
      loading={isPending}
      onSubmit={handleSubmit}
      requestNewLink={
        <Button asChild variant="outline" className="w-full">
          <Link to={ROUTES.forgotPassword}>{t('resetPassword.requestNewLink')}</Link>
        </Button>
      }
      footer={
        <p className="text-center text-sm text-muted-foreground">
          <Link
            to={ROUTES.login}
            className="inline-flex items-center gap-1 font-medium underline underline-offset-4"
          >
            <ArrowLeft className="h-3 w-3" />
            {t('forgotPassword.backToLogin')}
          </Link>
        </p>
      }
    />
  );
}
