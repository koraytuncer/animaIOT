import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { CheckCircle2 } from 'lucide-react';
import { Button } from '@repo/ui';
import { useFirmaRegister } from '../hooks/useFirmaAuthMutations';
import { FirmaRegisterForm } from '../components/FirmaRegisterForm';
import type { FirmaRegisterInput } from '../schemas/firmaAuthSchema';
import { FIRMA_ROUTES } from '@/routes/paths';

export function FirmaRegisterContainer() {
  const { t } = useTranslation('firma');
  const { mutate, isPending } = useFirmaRegister();
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(input: FirmaRegisterInput) {
    mutate(input, { onSuccess: () => setSubmitted(true) });
  }

  // Kayıt sonrası onay bekleniyor ekranı
  if (submitted) {
    return (
      <div className="flex flex-col items-center gap-4 text-center">
        <CheckCircle2 className="h-12 w-12 text-green-600" />
        <h2 className="text-lg font-semibold">{t('auth.pendingTitle')}</h2>
        <p className="text-sm text-muted-foreground">{t('auth.pendingMessage')}</p>
        <Button asChild variant="outline" className="mt-2">
          <Link to={FIRMA_ROUTES.login}>{t('auth.backToLogin')}</Link>
        </Button>
      </div>
    );
  }

  return (
    <>
      <FirmaRegisterForm loading={isPending} onSubmit={handleSubmit} />
      <p className="mt-4 text-center text-sm text-neutral-600">
        {t('auth.haveAccount')}{' '}
        <Link to={FIRMA_ROUTES.login} className="font-medium underline">
          {t('auth.loginLink')}
        </Link>
      </p>
    </>
  );
}
