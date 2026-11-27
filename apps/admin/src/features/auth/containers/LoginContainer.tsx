import { Link, useNavigate } from 'react-router-dom';
import { useLogin } from '../hooks/useAuthMutations';
import { LoginForm } from '../components/LoginForm';
import type { LoginInput } from '../schemas/authSchema';
import { ROUTES } from '@/routes/paths';
import { AUTH_COPY } from '@/lib/adminCopy';

export function LoginContainer() {
  const navigate = useNavigate();
  const { mutate, isPending } = useLogin();

  function handleSubmit(input: LoginInput) {
    mutate(input, {
      onSuccess: () => navigate(ROUTES.home),
      // Hata mesajı merkezî interceptor tarafından gösterilir.
    });
  }

  return (
    <LoginForm
      loading={isPending}
      onSubmit={handleSubmit}
      passwordAction={
        <Link
          to={ROUTES.forgotPassword}
          className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
        >
          {AUTH_COPY.forgotPasswordLink}
        </Link>
      }
    />
  );
}
