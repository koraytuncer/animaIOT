import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import { Button, Input, Text } from 'panelui-native';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { PasswordInput } from '@/components/PasswordInput';
import { AuthLayout } from '../components/AuthLayout';
import { useLogin } from '../hooks/useAuthMutations';
import { loginSchema, type LoginInput } from '../schemas/authSchema';

export function LoginContainer() {
  const { t } = useTranslation('auth');
  const router = useRouter();
  const { mutate, isPending } = useLogin();

  const { control, handleSubmit } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  function onSubmit(values: LoginInput) {
    mutate(values, { onSuccess: () => router.replace('/') });
  }

  return (
    <AuthLayout
      title={t('login.title')}
      subtitle={t('login.subtitle')}
      footer={
        <View className="flex-row items-center justify-center gap-1">
          <Text size="sm" muted>
            {t('login.noAccount')}
          </Text>
          <Button variant="ghost" size="sm" onPress={() => router.push('/register')}>
            {t('login.register')}
          </Button>
        </View>
      }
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
            avoidKeyboard
          />
        )}
      />

      <Controller
        control={control}
        name="password"
        render={({ field: { onChange, onBlur, value }, fieldState: { error } }) => (
          <PasswordInput
            label={t('login.password')}
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            errorMessage={error?.message}
            placeholder={t('login.passwordPlaceholder')}
            autoComplete="password"
            onSubmitEditing={() => handleSubmit(onSubmit)()}
            avoidKeyboard
          />
        )}
      />

      <View className="items-end">
        <Button variant="ghost" size="sm" onPress={() => router.push('/forgot-password')}>
          {t('login.forgotPassword')}
        </Button>
      </View>

      <Button onPress={() => handleSubmit(onSubmit)()} loading={isPending} fullWidth>
        {t('login.submit')}
      </Button>
    </AuthLayout>
  );
}
