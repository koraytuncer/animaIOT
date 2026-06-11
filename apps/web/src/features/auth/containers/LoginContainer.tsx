import { Link, useNavigate } from 'react-router-dom';
import { useLogin } from '../hooks/useAuthMutations';
import { LoginForm } from '../components/LoginForm';
import type { LoginInput } from '../schemas/authSchema';
import { ROUTES } from '@/routes/paths';

export function LoginContainer() {
  const navigate = useNavigate();
  const { mutate, isPending } = useLogin();

  function handleSubmit(input: LoginInput) {
    mutate(input, {
      onSuccess: () => navigate(ROUTES.farms),
      // Hata mesajı merkezî interceptor tarafından gösterilir.
    });
  }

  return (
    <>
      <LoginForm loading={isPending} onSubmit={handleSubmit} />
      <p className="mt-4 text-center text-sm text-neutral-600">
        Hesabın yok mu?{' '}
        <Link to={ROUTES.register} className="font-medium underline">
          Kayıt ol
        </Link>
      </p>
    </>
  );
}
