import { useNavigate } from 'react-router-dom';
import { useFirmaLogin } from '../hooks/useFirmaAuthMutations';
import { FirmaLoginForm } from '../components/FirmaLoginForm';
import type { FirmaLoginInput } from '../schemas/firmaAuthSchema';
import { FIRMA_ROUTES } from '@/routes/paths';
import { isFirmaProfileIncomplete } from '@/features/firma-settings/utils/firmaProfile';

export function FirmaLoginContainer() {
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

  return <FirmaLoginForm loading={isPending} onSubmit={handleSubmit} />;
}
