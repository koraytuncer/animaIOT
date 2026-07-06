import { Ionicons } from '@expo/vector-icons';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useRouter } from 'expo-router';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';
import { AuthScreen } from '@/components/auth/AuthScreen';
import { Button, CountrySelect, FormMessage, Input, Label, PasswordInput, PhoneInput, Select, Text } from '@/components/ui';
import { getCountryByCode } from '@/features/auth/constants/countries';
import { useThemeColors } from '@/lib/colors';
import { cn } from '@/lib/utils';
import { LANGUAGES } from '@/i18n/config';
import { useRegister } from '@/features/auth/hooks/useAuthMutations';
import { registerSchema, type RegisterInput } from '@/features/auth/schemas/authSchema';

const ACCOUNT_TYPES = [
  { value: 'individual' as const, icon: 'person' as const, labelKey: 'register.individual', descKey: 'register.individualDesc' },
  { value: 'corporate' as const, icon: 'business' as const, labelKey: 'register.corporate', descKey: 'register.corporateDesc' },
];

export default function RegisterScreen() {
  const { t } = useTranslation('auth');
  const router = useRouter();
  const colors = useThemeColors();
  const { mutate, isPending } = useRegister();

  // Telefon ülke kodu form dışında tutulur (web'deki phoneCountry state karşılığı).
  const [phoneCountry, setPhoneCountry] = useState('TR');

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
    // Yerel numaraya ülke telefon kodu eklenir (web ile aynı davranış).
    const code = getCountryByCode(phoneCountry)?.phoneCode ?? '';
    const localNumber = values.phone?.replace(/\s+/g, '') ?? '';
    const phone = localNumber ? `${code}${localNumber}` : '';
    mutate({ ...values, phone }, { onSuccess: () => router.replace('/') });
  }

  const languageOptions = LANGUAGES.map((lang) => ({ code: lang.code, label: lang.label }));

  return (
    <AuthScreen
      title={t('register.title')}
      subtitle={t('register.subtitle')}
      footer={
        <View className="flex-row justify-center gap-1">
          <Text className="text-sm text-muted-foreground">{t('register.hasAccount')}</Text>
          <Link href="/login">
            <Text className="text-sm font-semibold text-primary">{t('register.login')}</Text>
          </Link>
        </View>
      }
    >
      <View className="gap-4">
        {/* Üyelik tipi seçimi */}
        <View>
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
                        'relative flex-1 gap-2 rounded-md border-2 border-border p-3',
                        isSelected ? 'bg-primary/5' : 'bg-card',
                      )}
                    >
                      {isSelected && (
                        <Ionicons
                          name="checkmark-circle"
                          size={20}
                          color={colors.primary}
                          style={{ position: 'absolute', right: 10, top: 10 }}
                        />
                      )}
                      <View
                        className={cn(
                          'h-10 w-10 items-center justify-center rounded-lg',
                          isSelected ? 'bg-primary' : 'bg-muted',
                        )}
                      >
                        <Ionicons
                          name={type.icon}
                          size={20}
                          color={isSelected ? colors.primaryForeground : colors.mutedForeground}
                        />
                      </View>
                      <Text className={cn('text-sm font-semibold', isSelected ? 'text-primary' : 'text-foreground')}>
                        {t(type.labelKey)}
                      </Text>
                      <Text className="text-xs leading-normal text-muted-foreground">{t(type.descKey)}</Text>
                    </Pressable>
                  );
                })}
              </View>
            )}
          />
        </View>

        {/* Ad / Soyad */}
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

        {/* E-posta */}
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
                autoComplete="email"
                keyboardType="email-address"
              />
            )}
          />
          <FormMessage>{errors.email?.message}</FormMessage>
        </View>

        {/* Telefon (ülke kodu seçici + numara) */}
        <View>
          <Label>{t('register.phone')}</Label>
          <Controller
            control={control}
            name="phone"
            render={({ field: { onChange, onBlur, value } }) => (
              <PhoneInput
                value={value ?? ''}
                onChangeText={onChange}
                onBlur={onBlur}
                countryCode={phoneCountry}
                onCountryChange={setPhoneCountry}
                placeholder={t('register.phonePlaceholder')}
              />
            )}
          />
          <FormMessage>{errors.phone?.message}</FormMessage>
        </View>

        {/* Şifre */}
        <View>
          <Label>{t('register.password')}</Label>
          <Controller
            control={control}
            name="password"
            render={({ field: { onChange, onBlur, value } }) => (
              <PasswordInput
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                placeholder={t('register.passwordPlaceholder')}
              />
            )}
          />
          <FormMessage>{errors.password?.message}</FormMessage>
        </View>

        {/* Ülke / Dil */}
        <View className="flex-row gap-3">
          <View className="flex-1">
            <Label>{t('common:country')}</Label>
            <Controller
              control={control}
              name="country"
              render={({ field: { onChange, value } }) => (
                <CountrySelect
                  value={value ?? 'TR'}
                  onValueChange={onChange}
                  placeholder={t('common:countryPlaceholder')}
                />
              )}
            />
          </View>
          <View className="flex-1">
            <Label>{t('common:language.label')}</Label>
            <Controller
              control={control}
              name="language"
              render={({ field: { onChange, value } }) => (
                <Select
                  value={value}
                  onValueChange={onChange}
                  options={languageOptions}
                  placeholder={t('common:language.label')}
                />
              )}
            />
          </View>
        </View>

        <Button onPress={handleSubmit(onSubmit)} loading={isPending} className="mt-2">
          {t('register.submit')}
        </Button>
      </View>
    </AuthScreen>
  );
}
