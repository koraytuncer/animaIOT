import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useLogin } from '../hooks/useAuthMutations';
import { LoginForm } from '../components/LoginForm';
import type { LoginInput } from '../schemas/authSchema';
import { ROUTES } from '@/routes/paths';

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
      <LoginForm
        loading={isPending}
        onSubmit={handleSubmit}
        passwordAction={
          <Link
            to={ROUTES.forgotPassword}
            className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
          >
            {t('login.forgotPassword')}
          </Link>
        }
      />
      <p className="mt-4 text-center text-sm text-muted-foreground">
        {t('login.noAccount')}{' '}
        <Link to={ROUTES.register} className="font-medium underline underline-offset-4">
          {t('login.register')}
        </Link>
      </p>
    </>
  );
}
