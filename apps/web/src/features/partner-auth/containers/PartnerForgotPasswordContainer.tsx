import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft } from 'lucide-react';
import { ForgotPasswordForm } from '@repo/ui';
import { usePartnerForgotPassword } from '../hooks/usePartnerAuthMutations';
import { PARTNER_ROUTES } from '@/routes/paths';

export function PartnerForgotPasswordContainer() {
  const { t } = useTranslation('partner');
  const { mutateAsync, isPending } = usePartnerForgotPassword();

  return (
    <ForgotPasswordForm
      loading={isPending}
      onSubmit={mutateAsync}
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
