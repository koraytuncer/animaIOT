import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft } from 'lucide-react';
import { useFirmaLogin } from '../hooks/useFirmaAuthMutations';
import { FirmaLoginForm } from '../components/FirmaLoginForm';
import type { FirmaLoginInput } from '../schemas/firmaAuthSchema';
import { FIRMA_ROUTES, ROUTES } from '@/routes/paths';
import { isFirmaProfileIncomplete } from '@/features/firma-settings/utils/firmaProfile';

export function FirmaLoginContainer() {
  const { t } = useTranslation('firma');
  const navigate = useNavigate();
  const { mutate, isPending } = useFirmaLogin();

  function handleSubmit(input: FirmaLoginInput) {
    mutate(input, {
      onSuccess: (result) => {
        // Profili eksikse firma onboarding wizard'ına, tamamsa cihazlarına yönlendir
        const destination = isFirmaProfileIncomplete(result.firma)
          ? FIRMA_ROUTES.onboarding
          : FIRMA_ROUTES.devices;
        navigate(destination);
      },
    });
  }

  return (
    <>
      <FirmaLoginForm loading={isPending} onSubmit={handleSubmit} />
      <p className="mt-4 text-center text-sm text-muted-foreground">
        <Link
          to={ROUTES.login}
          className="inline-flex items-center gap-1 font-medium underline underline-offset-4"
        >
          <ArrowLeft className="h-3 w-3" />
          {t('auth.userLoginLink')}
        </Link>
      </p>
    </>
  );
}
