import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useRegister } from '../hooks/useAuthMutations';
import { RegisterForm } from '../components/RegisterForm';
import type { RegisterInput } from '../schemas/authSchema';
import { ROUTES } from '@/routes/paths';

export function RegisterContainer() {
  const { t } = useTranslation('auth');
  const navigate = useNavigate();
  const { mutate, isPending } = useRegister();

  function handleSubmit(input: RegisterInput) {
    mutate(input, {
      onSuccess: () => navigate(ROUTES.home),
      // Hata mesajı merkezî interceptor tarafından gösterilir.
    });
  }

  return (
    <>
      <RegisterForm loading={isPending} onSubmit={handleSubmit} />
      <p className="mt-4 text-center text-sm text-muted-foreground">
        {t('register.hasAccount')}{' '}
        <Link to={ROUTES.login} className="font-medium underline">
          {t('register.login')}
        </Link>
      </p>
    </>
  );
}
