import { zodResolver } from '@hookform/resolvers/zod';
import { Button, ChevronRightIcon, Input } from 'panelui-native';
import type { ReactNode } from 'react';
import { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { z } from 'zod';
import { AuthLayout } from '@/features/auth/components/AuthLayout';
import { useUpdateProfile } from '@/features/auth/hooks/useAuthMutations';
import type { AuthUser } from '@/features/auth/types/authTypes';
import { FarmLocationFields } from '@/features/cities/components/FarmLocationFields';
import i18n from '@/i18n';

const corporateInfoSchema = z.object({
  companyName: z.string().min(1, { error: () => i18n.t('farms:validation.companyNameRequired') }),
  taxNumber: z.string().min(1, { error: () => i18n.t('farms:validation.taxNumberRequired') }),
  taxOffice: z.string().min(1, { error: () => i18n.t('farms:validation.taxOfficeRequired') }),
  companyCountryCode: z.string().min(1, { error: () => i18n.t('farms:validation.countryRequired') }),
  companyCityId: z.string().min(1, { error: () => i18n.t('farms:validation.cityRequired') }),
  companyDistrictId: z.string().optional(),
});
type CorporateInfoValues = z.infer<typeof corporateInfoSchema>;

function toValues(user: AuthUser): CorporateInfoValues {
  return {
    companyName: user.companyName ?? '',
    taxNumber: user.taxNumber ?? '',
    taxOffice: user.taxOffice ?? '',
    companyCountryCode: user.companyCountryCode ?? 'TR',
    companyCityId: user.companyCityId ?? '',
    companyDistrictId: user.companyDistrictId ?? '',
  };
}

interface CorporateInfoStepProps {
  user: AuthUser;
  onComplete: () => void;
  /** Kartın üstündeki adım göstergesi (PanelUI `Steps`). */
  stepper?: ReactNode;
}

/** Kurumsal onboarding adım 1 — şirket bilgileri (PanelUI `Card` + `Input` + `Select`). */
export function CorporateInfoStep({ user, onComplete, stepper }: CorporateInfoStepProps) {
  const { t } = useTranslation('farms');
  const updateProfile = useUpdateProfile({ silentSuccess: true });

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<CorporateInfoValues>({
    resolver: zodResolver(corporateInfoSchema),
    defaultValues: toValues(user),
  });

  useEffect(() => {
    reset(toValues(user));
  }, [user, reset]);

  function onSubmit(values: CorporateInfoValues) {
    updateProfile.mutate(values, { onSuccess: () => onComplete() });
  }

  return (
    <AuthLayout
      title={t('onboarding.companyInfoTitle')}
      subtitle={t('onboarding.companyInfoDescription')}
      header={stepper}
    >
      <Controller
        control={control}
        name="companyName"
        render={({ field: { onChange, onBlur, value }, fieldState: { error } }) => (
          <Input
            label={t('onboarding.companyName')}
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            errorMessage={error?.message}
            placeholder={t('onboarding.companyNamePlaceholder')}
            avoidKeyboard
          />
        )}
      />

      <View className="flex-row gap-3">
        <Controller
          control={control}
          name="taxNumber"
          render={({ field: { onChange, onBlur, value }, fieldState: { error } }) => (
            <Input
              containerClassName="flex-1"
              label={t('onboarding.taxNumber')}
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              errorMessage={error?.message}
              placeholder={t('onboarding.taxNumberPlaceholder')}
              avoidKeyboard
            />
          )}
        />
        <Controller
          control={control}
          name="taxOffice"
          render={({ field: { onChange, onBlur, value }, fieldState: { error } }) => (
            <Input
              containerClassName="flex-1"
              label={t('onboarding.taxOffice')}
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              errorMessage={error?.message}
              placeholder={t('onboarding.taxOfficePlaceholder')}
              avoidKeyboard
            />
          )}
        />
      </View>

      <FarmLocationFields
        control={control}
        watch={watch}
        setValue={setValue}
        countryFieldName="companyCountryCode"
        cityFieldName="companyCityId"
        districtFieldName="companyDistrictId"
        errors={errors}
      />

      <Button
        onPress={() => handleSubmit(onSubmit)()}
        loading={updateProfile.isPending}
        endContent={<ChevronRightIcon size={16} />}
        fullWidth
      >
        {t('onboarding.nextStep')}
      </Button>
    </AuthLayout>
  );
}
