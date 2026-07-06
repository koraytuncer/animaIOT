import { Check, Sparkles } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import Animated, {
  FadeInUp,
  ZoomIn,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { Icon, Text } from '@/components/ui';
import { cn } from '@/lib/utils';

export const TRANSITION_MESSAGE_KEYS = ['onboarding.creating', 'onboarding.cleaning', 'onboarding.ready'] as const;
export const MESSAGE_INTERVAL = 1400;

export function OnboardingTransitionScreen() {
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
              className={cn('h-1.5 rounded-full', i <= index ? 'w-8 bg-primary' : 'w-4 bg-border')}
            />
          ))}
        </View>
      </Animated.View>
    </View>
  );
}
