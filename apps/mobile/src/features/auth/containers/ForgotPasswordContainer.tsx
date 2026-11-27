import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import { Button, Input, Text } from 'panelui-native';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { AuthLayout } from '../components/AuthLayout';
import { useForgotPassword } from '../hooks/useAuthMutations';
import { forgotPasswordSchema, type ForgotPasswordFormInput } from '../schemas/authSchema';

/**
 * "Şifremi unuttum" — e-postaya sıfırlama bağlantısı ister. Yeni şifre, bağlantının açtığı web
 * sayfasında belirlenir (uygulamada derin bağlantı yok); ardından uygulamaya yeni şifreyle girilir.
 */
export function ForgotPasswordContainer() {
  const { t } = useTranslation('auth');
  const router = useRouter();
  const { mutateAsync, isPending } = useForgotPassword();
  const [sent, setSent] = useState(false);

  const { control, handleSubmit } = useForm<ForgotPasswordFormInput>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  });

  async function onSubmit(values: ForgotPasswordFormInput) {
    try {
      await mutateAsync({ email: values.email.trim() });
      setSent(true);
    } catch {
      // Hata bildirimi HTTP katmanında (toast) gösterilir; adres düzeltilebilsin diye form korunur.
    }
  }

  const footer = (
    <View className="flex-row items-center justify-center">
      <Button variant="ghost" size="sm" onPress={() => router.replace('/login')}>
        {t('forgotPassword.backToLogin')}
      </Button>
    </View>
  );

  if (sent) {
    return (
      <AuthLayout
        title={t('forgotPassword.sentTitle')}
        subtitle={t('forgotPassword.sentDescription')}
        footer={footer}
      >
        <Text size="sm" muted>
          {t('forgotPassword.sentHint')}
        </Text>
        <Button variant="outline" onPress={() => setSent(false)} fullWidth>
          {t('forgotPassword.tryAgain')}
        </Button>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title={t('forgotPassword.title')}
      subtitle={t('forgotPassword.subtitle')}
      footer={footer}
    >
      <Controller
        control={control}
        name="email"
        render={({ field: { onChange, onBlur, value }, fieldState: { error } }) => (
          <Input
            label={t('login.email')}
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            errorMessage={error?.message}
            placeholder={t('login.emailPlaceholder')}
            autoCapitalize="none"
            autoComplete="email"
            keyboardType="email-address"
            onSubmitEditing={() => handleSubmit(onSubmit)()}
            avoidKeyboard
          />
        )}
      />

      <Button onPress={() => handleSubmit(onSubmit)()} loading={isPending} fullWidth>
        {t('forgotPassword.submit')}
      </Button>
    </AuthLayout>
  );
}
