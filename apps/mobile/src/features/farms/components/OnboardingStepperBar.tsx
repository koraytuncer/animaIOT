import { Check } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Icon, Text } from '@/components/ui';
import { cn } from '@/lib/utils';

interface OnboardingStepperBarProps {
  current: number;
  total: number;
}

export function OnboardingStepperBar({ current, total }: OnboardingStepperBarProps) {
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
