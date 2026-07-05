import { Ionicons } from '@expo/vector-icons';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useRouter } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from 'react-native';
import { Button, FormMessage, Input, Label, Text } from '@/components/ui';
import { cn } from '@/lib/utils';
import { useRegister } from '@/features/auth/hooks/useAuthMutations';
import { registerSchema, type RegisterInput } from '@/features/auth/schemas/authSchema';

const ACCOUNT_TYPES = [
  { value: 'individual' as const, icon: 'person' as const, labelKey: 'register.individual', descKey: 'register.individualDesc' },
  { value: 'corporate' as const, icon: 'business' as const, labelKey: 'register.corporate', descKey: 'register.corporateDesc' },
];

export default function RegisterScreen() {
  const { t } = useTranslation('auth');
  const router = useRouter();
  const { mutate, isPending } = useRegister();

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      password: '',
      country: 'TR',
      language: 'tr',
      accountType: 'individual',
    },
  });

  function onSubmit(values: RegisterInput) {
    mutate(values, { onSuccess: () => router.replace('/') });
  }

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-background"
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerClassName="px-6 py-8" keyboardShouldPersistTaps="handled">
        <Text className="mb-6 text-2xl font-bold text-foreground">{t('register.title')}</Text>

        <View className="mb-4">
          <Label>{t('register.accountType')}</Label>
          <Controller
            control={control}
            name="accountType"
            render={({ field: { onChange, value } }) => (
              <View className="flex-row gap-3">
                {ACCOUNT_TYPES.map((type) => {
                  const isSelected = value === type.value;
                  return (
                    <Pressable
                      key={type.value}
                      onPress={() => onChange(type.value)}
                      className={cn(
                        'flex-1 gap-2.5 rounded-xl border-2 p-4',
                        isSelected ? 'border-primary bg-accent' : 'border-border bg-card',
                      )}
                    >
                      <View
                        className={cn(
                          'h-10 w-10 items-center justify-center rounded-lg',
                          isSelected ? 'bg-primary' : 'bg-muted',
                        )}
                      >
                        <Ionicons
                          name={type.icon}
                          size={20}
                          color={isSelected ? 'rgb(var(--primary-foreground))' : 'rgb(var(--muted-foreground))'}
                        />
                      </View>
                      <Text className={cn('text-sm font-semibold', isSelected ? 'text-primary' : 'text-foreground')}>
                        {t(type.labelKey)}
                      </Text>
                      <Text className="text-xs text-muted-foreground">{t(type.descKey)}</Text>
                    </Pressable>
                  );
                })}
              </View>
            )}
          />
        </View>

        <View className="gap-4">
          <View className="flex-row gap-3">
            <View className="flex-1">
              <Label>{t('register.firstName')}</Label>
              <Controller
                control={control}
                name="firstName"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input value={value} onChangeText={onChange} onBlur={onBlur} placeholder={t('register.firstNamePlaceholder')} />
                )}
              />
              <FormMessage>{errors.firstName?.message}</FormMessage>
            </View>
            <View className="flex-1">
              <Label>{t('register.lastName')}</Label>
              <Controller
                control={control}
                name="lastName"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input value={value} onChangeText={onChange} onBlur={onBlur} placeholder={t('register.lastNamePlaceholder')} />
                )}
              />
              <FormMessage>{errors.lastName?.message}</FormMessage>
            </View>
          </View>

          <View>
            <Label>{t('register.email')}</Label>
            <Controller
              control={control}
              name="email"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  placeholder={t('register.emailPlaceholder')}
                  autoCapitalize="none"
                  keyboardType="email-address"
                />
              )}
            />
            <FormMessage>{errors.email?.message}</FormMessage>
          </View>

          <View>
            <Label>{t('register.phone')}</Label>
            <Controller
              control={control}
              name="phone"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  placeholder={t('register.phonePlaceholder')}
                  keyboardType="phone-pad"
                />
              )}
            />
            <FormMessage>{errors.phone?.message}</FormMessage>
          </View>

          <View>
            <Label>{t('register.password')}</Label>
            <Controller
              control={control}
              name="password"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  placeholder={t('register.passwordPlaceholder')}
                  secureTextEntry
                  autoCapitalize="none"
                />
              )}
            />
            <FormMessage>{errors.password?.message}</FormMessage>
          </View>

          <Button onPress={handleSubmit(onSubmit)} loading={isPending} className="mt-2">
            {t('register.submit')}
          </Button>
        </View>

        <View className="mt-6 flex-row justify-center gap-1">
          <Text className="text-sm text-muted-foreground">{t('register.haveAccount')}</Text>
          <Link href="/login">
            <Text className="text-sm font-medium text-primary underline">{t('register.loginLink')}</Text>
          </Link>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
