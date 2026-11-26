import { zodResolver } from '@hookform/resolvers/zod';
import { Button, ChevronLeftIcon, Input, PlusIcon } from 'panelui-native';
import type { ReactNode } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { AuthLayout } from '@/features/auth/components/AuthLayout';
import { FarmLocationFields } from '@/features/cities/components/FarmLocationFields';
import { useCreateFarm } from '../hooks/useFarms';
import { farmSchema, type FarmFormValues } from '../schemas/farmSchema';

const EMPTY_FARM: FarmFormValues = { name: '', countryCode: 'TR', cityId: '', districtId: '' };

interface FarmOnboardingStepProps {
  onBack?: () => void;
  onTransitionStart?: () => void;
  /** Kartın üstündeki adım göstergesi (yalnız kurumsal akışta). */
  stepper?: ReactNode;
}

/** İlk çiftliği oluşturma adımı — PanelUI `Card` + `Input` + konum `Select`'leri. */
export function FarmOnboardingStep({ onBack, onTransitionStart, stepper }: FarmOnboardingStepProps) {
  const { t } = useTranslation('farms');
  const createFarm = useCreateFarm({ silentSuccess: true });

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<FarmFormValues>({
    resolver: zodResolver(farmSchema),
    defaultValues: EMPTY_FARM,
  });

  function onSubmit(values: FarmFormValues) {
    const payload: FarmFormValues = { ...values, districtId: values.districtId || undefined };
    createFarm.mutate(payload, { onSuccess: () => onTransitionStart?.() });
  }

  return (
    <AuthLayout title={t('onboarding.title')} subtitle={t('onboarding.description')} header={stepper}>
      <Controller
        control={control}
        name="name"
        render={({ field: { onChange, onBlur, value }, fieldState: { error } }) => (
          <Input
            label={t('name')}
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            errorMessage={error?.message}
            placeholder={t('namePlaceholder')}
            avoidKeyboard
          />
        )}
      />

      <FarmLocationFields control={control} watch={watch} setValue={setValue} errors={errors} />

      <Button
        onPress={handleSubmit(onSubmit)}
        loading={createFarm.isPending}
        startContent={<PlusIcon size={16} />}
        fullWidth
      >
        {t('onboarding.submit')}
      </Button>
      {onBack ? (
        <Button variant="ghost" onPress={onBack} startContent={<ChevronLeftIcon size={16} />} fullWidth>
          {t('onboarding.backStep')}
        </Button>
      ) : null}
    </AuthLayout>
  );
}
