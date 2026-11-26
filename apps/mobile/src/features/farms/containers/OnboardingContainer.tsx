import { useRouter } from 'expo-router';
import { Steps } from 'panelui-native';
import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import Animated, { FadeIn } from 'react-native-reanimated';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { CorporateInfoStep } from '../components/CorporateInfoStep';
import { FarmOnboardingStep } from '../components/FarmOnboardingStep';
import {
  MESSAGE_INTERVAL,
  OnboardingTransitionScreen,
  TRANSITION_MESSAGE_KEYS,
} from '../components/OnboardingTransitionScreen';

export function OnboardingContainer() {
  const { t } = useTranslation('farms');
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

  const startTransition = () => setInTransition(true);

  // Bireysel hesapta tek adım var — gösterge yok.
  if (!isCorporate || !user) {
    return (
      <Animated.View key="farm-only" entering={FadeIn.duration(300)} style={{ flex: 1 }}>
        <FarmOnboardingStep onTransitionStart={startTransition} />
      </Animated.View>
    );
  }

  // Salt okunur gösterge: adımlar formla ilerler, göstergeye dokunarak atlanmaz.
  const stepper = (
    <Steps value={step}>
      <Steps.Item step={0} className="flex-1">
        <Steps.Indicator />
        <Steps.Title>{t('onboarding.stepCompany')}</Steps.Title>
      </Steps.Item>
      <Steps.Item step={1}>
        <Steps.Indicator />
        <Steps.Title>{t('onboarding.stepFarm')}</Steps.Title>
      </Steps.Item>
    </Steps>
  );

  return (
    <Animated.View key={`step-${step}`} entering={FadeIn.duration(300)} style={{ flex: 1 }}>
      {step === 0 ? (
        <CorporateInfoStep user={user} onComplete={() => setStep(1)} stepper={stepper} />
      ) : (
        <FarmOnboardingStep onBack={() => setStep(0)} onTransitionStart={startTransition} stepper={stepper} />
      )}
    </Animated.View>
  );
}
