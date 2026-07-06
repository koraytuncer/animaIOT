import { Building2, Check, ChevronLeft, ChevronRight, Plus, Sparkles, Warehouse } from 'lucide-react-native';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import Animated, {
  FadeIn,
  FadeInDown,
  FadeInUp,
  SlideInRight,
  ZoomIn,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { z } from 'zod';
import { Button, FormMessage, Icon, Input, Label, Text } from '@/components/ui';
import { elevatedShadow } from '@/lib/styles';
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
  const pulse = useSharedValue(1);

  useEffect(() => {
    pulse.value = withRepeat(
      withSequence(withTiming(1.08, { duration: 700 }), withTiming(1, { duration: 700 })),
      -1,
      true,
    );
  }, [pulse]);

  useEffect(() => {
    if (index >= TRANSITION_MESSAGE_KEYS.length - 1) return;
    const timer = setTimeout(() => setIndex((i) => i + 1), MESSAGE_INTERVAL);
    return () => clearTimeout(timer);
  }, [index]);

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.value }],
  }));

  const isReady = index === TRANSITION_MESSAGE_KEYS.length - 1;

  return (
    <View className="flex-1 items-center justify-center gap-8 bg-background px-8">
      <Animated.View
        entering={ZoomIn.duration(500)}
        style={pulseStyle}
        className="h-24 w-24 items-center justify-center rounded-full bg-success/10"
      >
        <Icon as={isReady ? Check : Sparkles} size={40} className="text-success" />
      </Animated.View>

      <Animated.View entering={FadeInUp.duration(400).delay(150)} className="items-center gap-3">
        <Text className="text-center text-xl font-semibold text-foreground">
          {t(TRANSITION_MESSAGE_KEYS[index])}
        </Text>
        <View className="flex-row gap-2">
          {TRANSITION_MESSAGE_KEYS.map((_, i) => (
            <View
              key={i}
              className={cn(
                'h-1.5 rounded-full',
                i <= index ? 'w-8 bg-primary' : 'w-4 bg-border',
              )}
            />
          ))}
        </View>
      </Animated.View>
    </View>
  );
}

function StepperBar({ current, total }: { current: number; total: number }) {
  const { t } = useTranslation('farms');
  const labels = [t('onboarding.stepCompany'), t('onboarding.stepFarm')];

  return (
    <Animated.View entering={FadeInDown.duration(400)} className="mb-6 flex-row items-center rounded-2xl border border-border bg-card px-4 py-4 shadow-sm">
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
                  <Icon as={Check} size={16} className="text-primary-foreground" />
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
    </Animated.View>
  );
}

function OnboardingCard({
  icon,
  title,
  description,
  children,
}: {
  icon: typeof Building2;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <View style={elevatedShadow} className="gap-4 rounded-3xl border border-border bg-card p-5">
      <View className="items-center gap-3">
        <View className="h-16 w-16 items-center justify-center rounded-2xl bg-primary/10">
          <Icon as={icon} size={30} className="text-primary" />
        </View>
        <Text className="text-center text-xl font-bold text-foreground">{title}</Text>
        <Text className="text-center text-sm leading-5 text-muted-foreground">{description}</Text>
      </View>
      {children}
    </View>
  );
}

function CorporateInfoStep({ user, onComplete }: { user: AuthUser; onComplete: () => void }) {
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

function FarmStep({ onBack, onTransitionStart }: { onBack?: () => void; onTransitionStart?: () => void }) {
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

      <OnboardingCard
        icon={Warehouse}
        title={t('onboarding.title')}
        description={t('onboarding.description')}
      >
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

  const content = !isCorporate || !user ? (
    <Animated.View key="farm-only" entering={FadeIn.duration(400)}>
      <FarmStep onTransitionStart={() => setInTransition(true)} />
    </Animated.View>
  ) : (
    <Animated.View key={`step-${step}`} entering={SlideInRight.duration(320)}>
      {step === 0 ? (
        <CorporateInfoStep user={user} onComplete={() => setStep(1)} />
      ) : (
        <FarmStep onBack={() => setStep(0)} onTransitionStart={() => setInTransition(true)} />
      )}
    </Animated.View>
  );

  return (
    <KeyboardAvoidingView className="flex-1 bg-background" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerClassName="flex-grow justify-center px-6 py-10" keyboardShouldPersistTaps="handled">
        <Animated.View entering={FadeInDown.duration(500)} className="mb-8 items-center gap-2">
          <Text className="text-2xl font-bold text-foreground">HeyeIO</Text>
          <Text className="text-sm text-muted-foreground">{i18n.t('common:tagline')}</Text>
        </Animated.View>

        {isCorporate && user ? <StepperBar current={step} total={2} /> : null}
        {content}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
