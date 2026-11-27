import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft } from 'lucide-react';
import { ForgotPasswordForm } from '@repo/ui';
import { useForgotPassword } from '../hooks/useAuthMutations';
import { ROUTES } from '@/routes/paths';

export function ForgotPasswordContainer() {
  const { t } = useTranslation('auth');
  const { mutateAsync, isPending } = useForgotPassword();

  return (
    <ForgotPasswordForm
      loading={isPending}
      onSubmit={mutateAsync}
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
