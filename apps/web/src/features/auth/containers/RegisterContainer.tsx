import { Link, useNavigate } from 'react-router-dom';
import { useRegister } from '../hooks/useAuthMutations';
import { RegisterForm } from '../components/RegisterForm';
import type { RegisterInput } from '../schemas/authSchema';
import { ROUTES } from '@/routes/paths';

export function RegisterContainer() {
  const navigate = useNavigate();
  const { mutate, isPending } = useRegister();

  function handleSubmit(input: RegisterInput) {
    mutate(input, {
      onSuccess: () => navigate(ROUTES.farms),
      // Hata mesajı merkezî interceptor tarafından gösterilir.
    });
  }

  return (
    <>
      <RegisterForm loading={isPending} onSubmit={handleSubmit} />
      <p className="mt-4 text-center text-sm text-neutral-600">
        Zaten hesabın var mı?{' '}
        <Link to={ROUTES.login} className="font-medium underline">
          Giriş yap
        </Link>
      </p>
    </>
  );
}
