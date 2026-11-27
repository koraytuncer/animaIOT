import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import { Button, Field, Input, RadioGroup, Select, Text } from 'panelui-native';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { PasswordInput } from '@/components/PasswordInput';
import { LANGUAGES, type LanguageCode } from '@/i18n/config';
import { AuthLayout } from '../components/AuthLayout';
import { COUNTRIES, getCountryByCode } from '../constants/countries';
import { useRegister } from '../hooks/useAuthMutations';
import { registerSchema, type RegisterInput } from '../schemas/authSchema';

const ACCOUNT_TYPES = [
  { value: 'individual' as const, labelKey: 'register.individual', descKey: 'register.individualDesc' },
  { value: 'corporate' as const, labelKey: 'register.corporate', descKey: 'register.corporateDesc' },
];

export function RegisterContainer() {
  const { t, i18n } = useTranslation('auth');
  const router = useRouter();
  const { mutate, isPending } = useRegister();
  const [phoneCountry, setPhoneCountry] = useState('TR');
  const phoneCode = getCountryByCode(phoneCountry)?.phoneCode ?? '';

  const { control, handleSubmit } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      password: '',
      country: 'TR',
      // Kayıt dili varsayılan olarak uygulamanın o anki dilidir.
      language: (i18n.resolvedLanguage ?? i18n.language) as LanguageCode,
      accountType: 'individual',
    },
  });

  function onSubmit(values: RegisterInput) {
    const localNumber = values.phone?.replace(/\s+/g, '') ?? '';
    const phone = localNumber ? `${phoneCode}${localNumber}` : '';
    mutate({ ...values, phone }, { onSuccess: () => router.replace('/') });
  }

  return (
    <AuthLayout
      title={t('register.title')}
      subtitle={t('register.subtitle')}
      footer={
        <View className="flex-row items-center justify-center gap-1">
          <Text size="sm" muted>
            {t('register.hasAccount')}
          </Text>
          <Button variant="ghost" size="sm" onPress={() => router.replace('/login')}>
            {t('register.login')}
          </Button>
        </View>
      }
    >
      <Controller
        control={control}
        name="accountType"
        render={({ field: { onChange, value } }) => (
          <Field.Set>
            <Field.Legend variant="label">{t('register.accountType')}</Field.Legend>
            <RadioGroup value={value} onValueChange={onChange} variant="card">
              {ACCOUNT_TYPES.map((type) => (
                <RadioGroup.Item
                  key={type.value}
                  value={type.value}
                  label={t(type.labelKey)}
                  description={t(type.descKey)}
                />
              ))}
            </RadioGroup>
          </Field.Set>
        )}
      />

      <View className="flex-row gap-3">
        <Controller
          control={control}
          name="firstName"
          render={({ field: { onChange, onBlur, value }, fieldState: { error } }) => (
            <Input
              containerClassName="flex-1"
              label={t('register.firstName')}
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              errorMessage={error?.message}
              placeholder={t('register.firstNamePlaceholder')}
              avoidKeyboard
            />
          )}
        />
        <Controller
          control={control}
          name="lastName"
          render={({ field: { onChange, onBlur, value }, fieldState: { error } }) => (
            <Input
              containerClassName="flex-1"
              label={t('register.lastName')}
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              errorMessage={error?.message}
              placeholder={t('register.lastNamePlaceholder')}
              avoidKeyboard
            />
          )}
        />
      </View>

      <Controller
        control={control}
        name="email"
        render={({ field: { onChange, onBlur, value }, fieldState: { error } }) => (
          <Input
            label={t('register.email')}
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            errorMessage={error?.message}
            placeholder={t('register.emailPlaceholder')}
            autoCapitalize="none"
            autoComplete="email"
            keyboardType="email-address"
            avoidKeyboard
          />
        )}
      />

      <Controller
        control={control}
        name="phone"
        render={({ field: { onChange, onBlur, value }, fieldState: { error } }) => (
          <Field invalid={!!error}>
            <Field.Label>{t('register.phone')}</Field.Label>
            <View className="flex-row gap-2">
              {/* Ülke kodu: tetikleyicide yalnız "+90", listede "+90 · Türkiye". */}
              <Select
                className="w-28"
                value={phoneCountry}
                valueLabel={phoneCode}
                onValueChange={setPhoneCountry}
                title={t('common:countryPlaceholder')}
                accessibilityLabel={t('common:countryPlaceholder')}
              >
                {COUNTRIES.map((country) => (
                  <Select.Item
                    key={country.code}
                    value={country.code}
                    label={`${country.phoneCode} · ${t(`common:countries.${country.code}`)}`}
                  />
                ))}
              </Select>
              <Input
                containerClassName="flex-1"
                value={value ?? ''}
                onChangeText={(text) => onChange(text.replace(/\D/g, ''))}
                onBlur={onBlur}
                placeholder={t('register.phonePlaceholder')}
                keyboardType="phone-pad"
                accessibilityLabel={t('register.phone')}
                avoidKeyboard
              />
            </View>
            {error?.message ? <Field.Error>{error.message}</Field.Error> : null}
          </Field>
        )}
      />

      <Controller
        control={control}
        name="password"
        render={({ field: { onChange, onBlur, value }, fieldState: { error } }) => (
          <PasswordInput
            label={t('register.password')}
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            errorMessage={error?.message}
            placeholder={t('register.passwordPlaceholder')}
            autoComplete="new-password"
            avoidKeyboard
          />
        )}
      />

      <View className="flex-row gap-3">
        <Controller
          control={control}
          name="country"
          render={({ field: { onChange, value } }) => (
            <Field className="flex-1">
              <Field.Label>{t('common:country')}</Field.Label>
              <Select
                value={value ?? 'TR'}
                onValueChange={onChange}
                placeholder={t('common:countryPlaceholder')}
                title={t('common:country')}
                accessibilityLabel={t('common:country')}
              >
                {COUNTRIES.map((country) => (
                  <Select.Item
                    key={country.code}
                    value={country.code}
                    label={t(`common:countries.${country.code}`)}
                  />
                ))}
              </Select>
            </Field>
          )}
        />
        <Controller
          control={control}
          name="language"
          render={({ field: { onChange, value } }) => (
            <Field className="flex-1">
              <Field.Label>{t('common:language.label')}</Field.Label>
              <Select
                value={value}
                onValueChange={onChange}
                placeholder={t('common:language.label')}
                title={t('common:language.label')}
                accessibilityLabel={t('common:language.label')}
              >
                {LANGUAGES.map((lang) => (
                  <Select.Item key={lang.code} value={lang.code} label={lang.label} />
                ))}
              </Select>
            </Field>
          )}
        />
      </View>

      <Button onPress={() => handleSubmit(onSubmit)()} loading={isPending} fullWidth>
        {t('register.submit')}
      </Button>
    </AuthLayout>
  );
}
