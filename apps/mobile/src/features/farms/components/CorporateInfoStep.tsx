import { Building2, ChevronRight } from 'lucide-react-native';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { z } from 'zod';
import { Button, FormMessage, Icon, Input, Label } from '@/components/ui';
import { FarmLocationFields } from '@/features/cities/components/FarmLocationFields';
import { useUpdateProfile } from '@/features/auth/hooks/useAuthMutations';
import type { AuthUser } from '@/features/auth/types/authTypes';
import i18n from '@/i18n';
import { OnboardingCard } from './OnboardingCard';

const corporateInfoSchema = z.object({
  companyName: z.string().min(1, { error: () => i18n.t('farms:validation.companyNameRequired') }),
  taxNumber: z.string().min(1, { error: () => i18n.t('farms:validation.taxNumberRequired') }),
  taxOffice: z.string().min(1, { error: () => i18n.t('farms:validation.taxOfficeRequired') }),
  companyCountryCode: z.string().min(1, { error: () => i18n.t('farms:validation.countryRequired') }),
  companyCityId: z.string().min(1, { error: () => i18n.t('farms:validation.cityRequired') }),
  companyDistrictId: z.string().optional(),
});
type CorporateInfoValues = z.infer<typeof corporateInfoSchema>;

interface CorporateInfoStepProps {
  user: AuthUser;
  onComplete: () => void;
}

export function CorporateInfoStep({ user, onComplete }: CorporateInfoStepProps) {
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
    defaultValues: {
      companyName: user.companyName ?? '',
      taxNumber: user.taxNumber ?? '',
      taxOffice: user.taxOffice ?? '',
      companyCountryCode: user.companyCountryCode ?? 'TR',
      companyCityId: user.companyCityId ?? '',
      companyDistrictId: user.companyDistrictId ?? '',
    },
  });

  useEffect(() => {
    reset({
      companyName: user.companyName ?? '',
      taxNumber: user.taxNumber ?? '',
      taxOffice: user.taxOffice ?? '',
      companyCountryCode: user.companyCountryCode ?? 'TR',
      companyCityId: user.companyCityId ?? '',
      companyDistrictId: user.companyDistrictId ?? '',
    });
  }, [user, reset]);

  function onSubmit(values: CorporateInfoValues) {
    updateProfile.mutate(values, { onSuccess: () => onComplete() });
  }

  return (
    <OnboardingCard
      icon={Building2}
      title={t('onboarding.companyInfoTitle')}
      description={t('onboarding.companyInfoDescription')}
    >
      <View>
        <Label>{t('onboarding.companyName')}</Label>
        <Controller
          control={control}
          name="companyName"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input value={value} onChangeText={onChange} onBlur={onBlur} placeholder={t('onboarding.companyNamePlaceholder')} />
          )}
        />
        <FormMessage>{errors.companyName?.message}</FormMessage>
      </View>

      <View className="flex-row gap-3">
        <View className="flex-1">
          <Label>{t('onboarding.taxNumber')}</Label>
          <Controller
            control={control}
            name="taxNumber"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input value={value} onChangeText={onChange} onBlur={onBlur} placeholder={t('onboarding.taxNumberPlaceholder')} />
            )}
          />
          <FormMessage>{errors.taxNumber?.message}</FormMessage>
        </View>
        <View className="flex-1">
          <Label>{t('onboarding.taxOffice')}</Label>
          <Controller
            control={control}
            name="taxOffice"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input value={value} onChangeText={onChange} onBlur={onBlur} placeholder={t('onboarding.taxOfficePlaceholder')} />
            )}
          />
          <FormMessage>{errors.taxOffice?.message}</FormMessage>
        </View>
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

      <Button onPress={handleSubmit(onSubmit)} loading={updateProfile.isPending} className="mt-2">
        {t('onboarding.nextStep')}
        <Icon as={ChevronRight} size={16} className="text-primary-foreground" />
      </Button>
    </OnboardingCard>
  );
}
