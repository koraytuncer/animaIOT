import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { ForgotPasswordForm } from '@repo/ui';
import { useForgotPassword } from '../hooks/useAuthMutations';
import { ROUTES } from '@/routes/paths';
import { AUTH_COPY } from '@/lib/adminCopy';

export function ForgotPasswordContainer() {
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
            {AUTH_COPY.backToLogin}
          </Link>
        </p>
      }
    />
  );
}
