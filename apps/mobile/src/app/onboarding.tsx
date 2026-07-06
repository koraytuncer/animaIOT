import { Ionicons } from '@expo/vector-icons';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { z } from 'zod';
import { Button, FormMessage, Input, Label, Text } from '@/components/ui';
import { useThemeColors } from '@/lib/colors';
import { cn } from '@/lib/utils';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useUpdateProfile } from '@/features/auth/hooks/useAuthMutations';
import type { AuthUser } from '@/features/auth/types/authTypes';
import { FarmLocationFields } from '@/features/cities/components/FarmLocationFields';
import { useCreateFarm } from '@/features/farms/hooks/useFarms';
import { farmSchema, type FarmFormValues } from '@/features/farms/schemas/farmSchema';
import i18n from '@/i18n';

const EMPTY_FARM: FarmFormValues = { name: '', countryCode: 'TR', cityId: '', districtId: '' };

const TRANSITION_MESSAGE_KEYS = ['onboarding.creating', 'onboarding.cleaning', 'onboarding.ready'] as const;
const MESSAGE_INTERVAL = 1400;

const corporateInfoSchema = z.object({
  companyName: z.string().min(1, { error: () => i18n.t('farms:validation.companyNameRequired') }),
  taxNumber: z.string().min(1, { error: () => i18n.t('farms:validation.taxNumberRequired') }),
  taxOffice: z.string().min(1, { error: () => i18n.t('farms:validation.taxOfficeRequired') }),
  companyCountryCode: z.string().min(1, { error: () => i18n.t('farms:validation.countryRequired') }),
  companyCityId: z.string().min(1, { error: () => i18n.t('farms:validation.cityRequired') }),
  companyDistrictId: z.string().optional(),
});
type CorporateInfoValues = z.infer<typeof corporateInfoSchema>;

function TransitionScreen() {
  const { t } = useTranslation('farms');
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (index >= TRANSITION_MESSAGE_KEYS.length - 1) return;
    const timer = setTimeout(() => setIndex((i) => i + 1), MESSAGE_INTERVAL);
    return () => clearTimeout(timer);
  }, [index]);

  return (
    <View className="flex-1 items-center justify-center gap-6 bg-background">
      <ActivityIndicator size="large" />
      <Text className="text-lg font-medium text-foreground">{t(TRANSITION_MESSAGE_KEYS[index])}</Text>
    </View>
  );
}

function StepperBar({ current, total }: { current: number; total: number }) {
  const { t } = useTranslation('farms');
  const colors = useThemeColors();
  const labels = [t('onboarding.stepCompany'), t('onboarding.stepFarm')];

  return (
    <View className="mb-6 flex-row items-center rounded-xl border border-border bg-card px-4 py-4 shadow-sm">
      {Array.from({ length: total }, (_, i) => {
        const isDone = i < current;
        const isActive = i === current;
        return (
          <View key={i} className={cn('flex-row items-center', i < total - 1 && 'flex-1')}>
            <View className="flex-row items-center gap-2.5">
              <View
                className={cn(
                  'h-8 w-8 items-center justify-center rounded-full',
                  isDone || isActive ? 'bg-primary' : 'bg-muted',
                )}
              >
                {isDone ? (
                  <Ionicons name="checkmark" size={16} color={colors.primaryForeground} />
                ) : (
                  <Text
                    className={cn(
                      'text-sm font-semibold',
                      isActive ? 'text-primary-foreground' : 'text-muted-foreground',
                    )}
                  >
                    {i + 1}
                  </Text>
                )}
              </View>
              <Text
                className={cn(
                  'text-sm font-semibold',
                  isDone || isActive ? 'text-foreground' : 'text-muted-foreground',
                )}
              >
                {labels[i]}
              </Text>
            </View>
            {i < total - 1 && (
              <View className={cn('mx-3 h-0.5 flex-1 rounded-full', isDone ? 'bg-primary' : 'bg-border')} />
            )}
          </View>
        );
      })}
    </View>
  );
}

function CorporateInfoStep({ user, onComplete }: { user: AuthUser; onComplete: () => void }) {
  const { t } = useTranslation('farms');
  const colors = useThemeColors();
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

  // Kullanıcı "Geri" ile bu adıma dönerse daha önce girdiği/kaydedilmiş bilgiler yeniden gösterilir.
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
    <View className="gap-4 rounded-xl border border-border bg-card p-5">
      <View className="mb-2 items-center gap-3">
        <View className="h-14 w-14 items-center justify-center rounded-full bg-accent">
          <Ionicons name="business" size={26} color={colors.primary} />
        </View>
        <Text className="text-xl font-bold text-foreground">{t('onboarding.companyInfoTitle')}</Text>
        <Text className="text-center text-sm text-muted-foreground">{t('onboarding.companyInfoDescription')}</Text>
      </View>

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
      </Button>
    </View>
  );
}

function FarmStep({ onBack, onTransitionStart }: { onBack?: () => void; onTransitionStart?: () => void }) {
  const { t } = useTranslation('farms');
  const colors = useThemeColors();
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
    <View className="relative gap-4 rounded-xl border border-border bg-card p-5">
      {onBack && (
        <Button variant="ghost" size="sm" onPress={onBack} className="absolute left-2 top-2 z-10 self-start px-2">
          <Ionicons name="chevron-back" size={16} color={colors.foreground} />
          <Text className="text-sm text-foreground">{t('onboarding.backStep')}</Text>
        </Button>
      )}
      <View className={cn('mb-2 items-center gap-3', onBack && 'mt-8')}>
        <View className="h-14 w-14 items-center justify-center rounded-full bg-accent">
          <Ionicons name="business-outline" size={26} color={colors.primary} />
        </View>
        <Text className="text-xl font-bold text-foreground">{t('onboarding.title')}</Text>
        <Text className="text-center text-sm text-muted-foreground">{t('onboarding.description')}</Text>
      </View>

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
        {t('onboarding.submit')}
      </Button>
    </View>
  );
}

export default function OnboardingScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const isCorporate = user?.accountType === 'corporate';
  const hasCorporateInfo = !!(user?.taxNumber && user?.companyName);
  const [inTransition, setInTransition] = useState(false);

  const [step, setStep] = useState(() => {
    if (isCorporate && !hasCorporateInfo) return 0;
    return isCorporate ? 1 : 0;
  });

  const goToDashboard = useCallback(() => {
    router.replace('/');
  }, [router]);

  useEffect(() => {
    if (!inTransition) return;
    const totalDuration = TRANSITION_MESSAGE_KEYS.length * MESSAGE_INTERVAL + 400;
    const timer = setTimeout(goToDashboard, totalDuration);
    return () => clearTimeout(timer);
  }, [inTransition, goToDashboard]);

  if (inTransition) return <TransitionScreen />;

  if (!isCorporate || !user) {
    return (
      <KeyboardAvoidingView className="flex-1 bg-background" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerClassName="flex-1 justify-center px-6 py-8" keyboardShouldPersistTaps="handled">
          <FarmStep onTransitionStart={() => setInTransition(true)} />
        </ScrollView>
      </KeyboardAvoidingView>
    );
  }

  return (
    <KeyboardAvoidingView className="flex-1 bg-background" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerClassName="px-6 py-8" keyboardShouldPersistTaps="handled">
        <StepperBar current={step} total={2} />
        {step === 0 ? (
          <CorporateInfoStep user={user} onComplete={() => setStep(1)} />
        ) : (
          <FarmStep onBack={() => setStep(0)} onTransitionStart={() => setInTransition(true)} />
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
