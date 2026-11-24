import { useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { FadeIn, FadeInDown, SlideInRight } from 'react-native-reanimated';
import { Text } from '@/components/ui';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { CorporateInfoStep } from '../components/CorporateInfoStep';
import { FarmOnboardingStep } from '../components/FarmOnboardingStep';
import { OnboardingStepperBar } from '../components/OnboardingStepperBar';
import {
  MESSAGE_INTERVAL,
  OnboardingTransitionScreen,
  TRANSITION_MESSAGE_KEYS,
} from '../components/OnboardingTransitionScreen';

export function OnboardingContainer() {
  const { t } = useTranslation('common');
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

  if (inTransition) return <OnboardingTransitionScreen />;

  const content = !isCorporate || !user ? (
    <Animated.View key="farm-only" entering={FadeIn.duration(400)}>
      <FarmOnboardingStep onTransitionStart={() => setInTransition(true)} />
    </Animated.View>
  ) : (
    <Animated.View key={`step-${step}`} entering={SlideInRight.duration(320)}>
      {step === 0 ? (
        <CorporateInfoStep user={user} onComplete={() => setStep(1)} />
      ) : (
        <FarmOnboardingStep onBack={() => setStep(0)} onTransitionStart={() => setInTransition(true)} />
      )}
    </Animated.View>
  );

  return (
    <SafeAreaView className="flex-1 bg-background">
      <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerClassName="flex-grow justify-center px-6 py-10"
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Animated.View entering={FadeInDown.duration(500)} className="mb-8 items-center gap-2">
            <Text className="text-2xl font-bold text-foreground">{t('appName')}</Text>
            <Text className="text-sm text-muted-foreground">{t('tagline')}</Text>
          </Animated.View>

          {isCorporate && user ? <OnboardingStepperBar current={step} total={2} /> : null}
          {content}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
