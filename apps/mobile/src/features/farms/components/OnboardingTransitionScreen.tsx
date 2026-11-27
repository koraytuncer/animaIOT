import { Progress } from 'panelui-native';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Text, View } from 'react-native';

export const TRANSITION_MESSAGE_KEYS = ['onboarding.creating', 'onboarding.cleaning', 'onboarding.ready'] as const;
export const MESSAGE_INTERVAL = 1400;

/** Çiftlik oluşturulduktan sonra panele geçiş — tek satır durum metni + ilerleme çubuğu. */
export function OnboardingTransitionScreen() {
  const { t } = useTranslation('farms');
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (index >= TRANSITION_MESSAGE_KEYS.length - 1) return;
    const timer = setTimeout(() => setIndex((i) => i + 1), MESSAGE_INTERVAL);
    return () => clearTimeout(timer);
  }, [index]);

  const isReady = index === TRANSITION_MESSAGE_KEYS.length - 1;

  return (
    <View className="flex-1 items-center justify-center gap-6 bg-background px-10" accessibilityLiveRegion="polite">
      <Text className="text-center text-xl font-semibold text-foreground">{t(TRANSITION_MESSAGE_KEYS[index])}</Text>
      <View className="w-full max-w-xs">
        <Progress
          value={index + 1}
          maxValue={TRANSITION_MESSAGE_KEYS.length}
          color={isReady ? 'success' : 'primary'}
        />
      </View>
    </View>
  );
}
