import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Button, FormMessage, Label, PasswordInput, Text } from '@/components/ui';
import { AppBottomSheet } from '@/components/widgets';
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

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ChangePasswordValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: EMPTY_VALUES,
  });

  // Form sheet açılırken sıfırlanır (kapanışta değil — kapanma animasyonunda alanlar boşalmasın).
  useEffect(() => {
    if (open) reset(EMPTY_VALUES);
  }, [open, reset]);

  function onSubmit({ currentPassword, newPassword }: ChangePasswordValues) {
    changePassword.mutate(
      { currentPassword, newPassword },
      { onSuccess: () => onOpenChange(false) },
    );
  }

  return (
    <AppBottomSheet
      open={open}
      onOpenChange={onOpenChange}
      title={t('auth:changePassword.title')}
      snapPoints={['85%']}
    >
      <View className="gap-4">
        <Text className="text-sm text-muted-foreground">{t('auth:changePassword.description')}</Text>

        {FIELDS.map(({ name, labelKey, autoComplete }) => (
          <View key={name}>
            <Label>{t(`auth:${labelKey}`)}</Label>
            <Controller
              control={control}
              name={name}
              render={({ field: { onChange, onBlur, value } }) => (
                <PasswordInput
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  autoComplete={autoComplete}
                  autoCorrect={false}
                />
              )}
            />
            <FormMessage>{errors[name]?.message}</FormMessage>
          </View>
        ))}

        <View className="flex-row gap-3 pt-2">
          <Button variant="outline" className="flex-1" onPress={() => onOpenChange(false)}>
            {t('common:actions.cancel')}
          </Button>
          <Button
            onPress={handleSubmit(onSubmit)}
            loading={changePassword.isPending}
            className="flex-1"
          >
            {t('auth:changePassword.submit')}
          </Button>
        </View>
      </View>
    </AppBottomSheet>
  );
}
