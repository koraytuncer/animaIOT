import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useRouter } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { Button, FormMessage, Input, Label, Text } from '@/components/ui';
import { useLogin } from '@/features/auth/hooks/useAuthMutations';
import { loginSchema, type LoginInput } from '@/features/auth/schemas/authSchema';

export default function LoginScreen() {
  const { t } = useTranslation('auth');
  const router = useRouter();
  const { mutate, isPending } = useLogin();

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  function onSubmit(values: LoginInput) {
    // Hata mesajı merkezî interceptor (createHttpClient) tarafından toast olarak gösterilir.
    mutate(values, { onSuccess: () => router.replace('/') });
  }

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-background"
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerClassName="flex-1 justify-center px-6" keyboardShouldPersistTaps="handled">
        <View className="mb-8 gap-1">
          <Text className="text-2xl font-bold text-foreground">{t('login.title')}</Text>
        </View>

        <View className="gap-4">
          <View>
            <Label>{t('login.email')}</Label>
            <Controller
              control={control}
              name="email"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  placeholder={t('login.emailPlaceholder')}
                  autoCapitalize="none"
                  autoComplete="email"
                  keyboardType="email-address"
                />
              )}
            />
            <FormMessage>{errors.email?.message}</FormMessage>
          </View>

          <View>
            <Label>{t('login.password')}</Label>
            <Controller
              control={control}
              name="password"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  placeholder={t('login.passwordPlaceholder')}
                  secureTextEntry
                  autoCapitalize="none"
                  autoComplete="password"
                />
              )}
            />
            <FormMessage>{errors.password?.message}</FormMessage>
          </View>

          <Button onPress={handleSubmit(onSubmit)} loading={isPending} className="mt-2">
            {t('login.submit')}
          </Button>
        </View>

        <View className="mt-6 flex-row justify-center gap-1">
          <Text className="text-sm text-muted-foreground">{t('login.noAccount')}</Text>
          <Link href="/register">
            <Text className="text-sm font-medium text-primary underline">{t('login.register')}</Text>
          </Link>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
