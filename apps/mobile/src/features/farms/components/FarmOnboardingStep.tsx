import { ChevronLeft, Plus, Warehouse } from 'lucide-react-native';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Button, FormMessage, Icon, Input, Label } from '@/components/ui';
import { FarmLocationFields } from '@/features/cities/components/FarmLocationFields';
import { useCreateFarm } from '../hooks/useFarms';
import { farmSchema, type FarmFormValues } from '../schemas/farmSchema';
import { OnboardingCard } from './OnboardingCard';

const EMPTY_FARM: FarmFormValues = { name: '', countryCode: 'TR', cityId: '', districtId: '' };

interface FarmOnboardingStepProps {
  onBack?: () => void;
  onTransitionStart?: () => void;
}

export function FarmOnboardingStep({ onBack, onTransitionStart }: FarmOnboardingStepProps) {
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
    <View className="relative">
      {onBack ? (
        <Button variant="ghost" size="sm" onPress={onBack} className="absolute -top-2 left-0 z-10 self-start px-2">
          <Icon as={ChevronLeft} size={16} className="text-foreground" />
          {t('onboarding.backStep')}
        </Button>
      ) : null}

      <OnboardingCard icon={Warehouse} title={t('onboarding.title')} description={t('onboarding.description')}>
        <View>
          <Label>{t('name')}</Label>
          <Controller
            control={control}
            name="name"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input value={value} onChangeText={onChange} onBlur={onBlur} placeholder={t('namePlaceholder')} />
            )}
          />
          <FormMessage>{errors.name?.message}</FormMessage>
        </View>

        <FarmLocationFields control={control} watch={watch} setValue={setValue} errors={errors} />

        <Button onPress={handleSubmit(onSubmit)} loading={createFarm.isPending} className="mt-2">
          <Icon as={Plus} size={16} className="text-primary-foreground" />
          {t('onboarding.submit')}
        </Button>
      </OnboardingCard>
    </View>
  );
}
