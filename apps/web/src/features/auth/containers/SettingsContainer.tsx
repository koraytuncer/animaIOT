import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { ChangePasswordCard } from '@repo/ui';
import { SettingsForm } from '../components/SettingsForm';
import { useAuth } from '../hooks/useAuth';
import { useChangePassword, useUpdateProfile } from '../hooks/useAuthMutations';
import type { SettingsInput } from '../schemas/authSchema';

export function SettingsContainer() {
  const { t } = useTranslation('auth');
  const { user } = useAuth();
  const { mutate, isPending } = useUpdateProfile();
  const changePassword = useChangePassword();

  if (!user) {
    return null;
  }

  function handleSubmit(input: SettingsInput) {
    mutate(input, {
      onSuccess: () => {
        toast.success(t('settings.saved'));
      },
    });
  }

  return (
    <SettingsForm user={user} loading={isPending} onSubmit={handleSubmit}>
      <ChangePasswordCard
        className="mt-6"
        loading={changePassword.isPending}
        onSubmit={changePassword.mutateAsync}
      />
    </SettingsForm>
  );
}
