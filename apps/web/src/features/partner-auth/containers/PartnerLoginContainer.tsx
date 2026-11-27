import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft } from 'lucide-react';
import { usePartnerLogin } from '../hooks/usePartnerAuthMutations';
import { PartnerLoginForm } from '../components/PartnerLoginForm';
import type { PartnerLoginInput } from '../schemas/partnerAuthSchema';
import { PARTNER_ROUTES, ROUTES } from '@/routes/paths';
import { isPartnerProfileIncomplete } from '@/features/partner-settings/utils/partnerProfile';

export function PartnerLoginContainer() {
  const { t } = useTranslation('partner');
  const navigate = useNavigate();
  const { mutate, isPending } = usePartnerLogin();

  function handleSubmit(input: PartnerLoginInput) {
    mutate(input, {
      onSuccess: (result) => {
        // Profili eksikse partner onboarding wizard'ına, tamamsa cihazlarına yönlendir
        const destination = isPartnerProfileIncomplete(result.partner)
          ? PARTNER_ROUTES.onboarding
          : PARTNER_ROUTES.devices;
        navigate(destination);
      },
    });
  }

  return (
    <>
      <PartnerLoginForm
        loading={isPending}
        onSubmit={handleSubmit}
        passwordAction={
          <Link
            to={PARTNER_ROUTES.forgotPassword}
            className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
          >
            {t('auth.forgotPassword')}
          </Link>
        }
      />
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
