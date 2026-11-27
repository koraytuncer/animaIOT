import { zodResolver } from '@hookform/resolvers/zod';
import { BottomSheet, Button } from 'panelui-native';
import { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { PasswordInput } from '@/components/PasswordInput';
import { SheetKeyboardSpacer } from '@/ui';
import { useChangePassword } from '../hooks/useAuthMutations';
import { changePasswordSchema, type ChangePasswordValues } from '../schemas/authSchema';

const EMPTY_VALUES: ChangePasswordValues = {
  currentPassword: '',
  newPassword: '',
  confirmPassword: '',
};

const FIELDS = [
  { name: 'currentPassword', labelKey: 'changePassword.current', autoComplete: 'current-password' },
  { name: 'newPassword', labelKey: 'changePassword.new', autoComplete: 'new-password' },
  { name: 'confirmPassword', labelKey: 'changePassword.confirm', autoComplete: 'new-password' },
] as const;

interface ChangePasswordSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/** Parola değiştirme — web'deki ChangePasswordCard ile aynı kurallar (`POST /auth/change-password`). */
export function ChangePasswordSheet({ open, onOpenChange }: ChangePasswordSheetProps) {
  const { t } = useTranslation(['auth', 'common']);
  const changePassword = useChangePassword();

  const { control, handleSubmit, reset } = useForm<ChangePasswordValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: EMPTY_VALUES,
  });

  // Form sheet açılırken sıfırlanır (kapanışta değil — kapanma animasyonunda alanlar boşalmasın).
  useEffect(() => {
    if (open) reset(EMPTY_VALUES);
  }, [open, reset]);

  function onSubmit({ currentPassword, newPassword }: ChangePasswordValues) {
    changePassword.mutate({ currentPassword, newPassword }, { onSuccess: () => onOpenChange(false) });
  }

  return (
    <BottomSheet open={open} onOpenChange={onOpenChange}>
      <BottomSheet.Content>
        <BottomSheet.Header
          title={t('auth:changePassword.title')}
          description={t('auth:changePassword.description')}
        />
        <BottomSheet.Body contentContainerStyle={{ gap: 16 }} keyboardShouldPersistTaps="handled">
          {FIELDS.map(({ name, labelKey, autoComplete }) => (
            <Controller
              key={name}
              control={control}
              name={name}
              render={({ field: { onChange, onBlur, value }, fieldState: { error } }) => (
                <PasswordInput
                  label={t(`auth:${labelKey}`)}
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  errorMessage={error?.message}
                  autoComplete={autoComplete}
                  avoidKeyboard
                />
              )}
            />
          ))}
        </BottomSheet.Body>
        <BottomSheet.Footer className="flex-row gap-3">
          <Button variant="outline" className="flex-1" onPress={() => onOpenChange(false)}>
            {t('common:actions.cancel')}
          </Button>
          <Button className="flex-1" onPress={() => handleSubmit(onSubmit)()} loading={changePassword.isPending}>
            {t('auth:changePassword.submit')}
          </Button>
        </BottomSheet.Footer>
        {/* Klavye açılınca sheet aksiyonlarıyla birlikte klavyenin üstüne çıkar. */}
        <SheetKeyboardSpacer />
      </BottomSheet.Content>
    </BottomSheet>
  );
}
