import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useFirmaLogin } from '../hooks/useFirmaAuthMutations';
import { FirmaLoginForm } from '../components/FirmaLoginForm';
import type { FirmaLoginInput } from '../schemas/firmaAuthSchema';
import { FIRMA_ROUTES } from '@/routes/paths';
import { isFirmaProfileIncomplete } from '@/features/firma-settings/utils/firmaProfile';

export function FirmaLoginContainer() {
  const { t } = useTranslation('firma');
  const navigate = useNavigate();
  const { mutate, isPending } = useFirmaLogin();

  function handleSubmit(input: FirmaLoginInput) {
    mutate(input, {
      onSuccess: (result) => {
        const destination = isFirmaProfileIncomplete(result.firma)
          ? FIRMA_ROUTES.settings
          : FIRMA_ROUTES.devices;
        navigate(destination);
      },
    });
  }

  return (
    <>
      <FirmaLoginForm loading={isPending} onSubmit={handleSubmit} />
      <p className="mt-4 text-center text-sm text-neutral-600">
        {t('auth.noAccount')}{' '}
        <Link to={FIRMA_ROUTES.register} className="font-medium underline">
          {t('auth.registerLink')}
        </Link>
      </p>
    </>
  );
}
