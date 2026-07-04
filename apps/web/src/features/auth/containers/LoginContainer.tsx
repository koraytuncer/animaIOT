import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Building2 } from 'lucide-react';
import { Button } from '@repo/ui';
import { useLogin } from '../hooks/useAuthMutations';
import { LoginForm } from '../components/LoginForm';
import type { LoginInput } from '../schemas/authSchema';
import { ROUTES, PARTNER_ROUTES } from '@/routes/paths';

export function LoginContainer() {
  const { t } = useTranslation('auth');
  const navigate = useNavigate();
  const { mutate, isPending } = useLogin();

  function handleSubmit(input: LoginInput) {
    mutate(input, {
      onSuccess: () => navigate(ROUTES.home),
      // Hata mesajı merkezî interceptor tarafından gösterilir.
    });
  }

  return (
    <>
      <LoginForm loading={isPending} onSubmit={handleSubmit} />
      <p className="mt-4 text-center text-sm text-muted-foreground">
        {t('login.noAccount')}{' '}
        <Link to={ROUTES.register} className="font-medium underline underline-offset-4">
          {t('login.register')}
        </Link>
      </p>
      <div className="mt-4 flex items-center gap-3">
        <div className="h-px flex-1 bg-border" />
        <span className="text-xs text-muted-foreground">{t('login.orSeparator')}</span>
        <div className="h-px flex-1 bg-border" />
      </div>
      <Button variant="outline" className="mt-3 w-full" asChild>
        <Link to={PARTNER_ROUTES.login}>
          <Building2 className="mr-2 h-4 w-4" />
          {t('login.partnerLogin')}
        </Link>
      </Button>
    </>
  );
}
