import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { SettingsForm } from '../components/SettingsForm';
import { useAuth } from '../hooks/useAuth';
import { useUpdateProfile } from '../hooks/useAuthMutations';
import type { SettingsInput } from '../schemas/authSchema';

export function SettingsContainer() {
  const { t } = useTranslation('auth');
  const { user } = useAuth();
  const { mutate, isPending } = useUpdateProfile();

  if (!user) {
    return null;
  }

  function handleSubmit(input: SettingsInput) {
    mutate(input as Record<string, unknown>, {
      onSuccess: () => {
        toast.success(t('settings.saved'));
      },
    });
  }

  return <SettingsForm user={user} loading={isPending} onSubmit={handleSubmit} />;
}
