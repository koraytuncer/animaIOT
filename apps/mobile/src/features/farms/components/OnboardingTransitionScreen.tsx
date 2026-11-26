import { CheckCircleIcon, EmptyState, Progress, SparklesIcon } from 'panelui-native';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useCSSVariable } from 'uniwind';

export const TRANSITION_MESSAGE_KEYS = ['onboarding.creating', 'onboarding.cleaning', 'onboarding.ready'] as const;
export const MESSAGE_INTERVAL = 1400;

/** Çiftlik oluşturulduktan sonra panele geçiş — PanelUI `EmptyState` + belirli `Progress`. */
export function OnboardingTransitionScreen() {
  const { t } = useTranslation('farms');
  const [index, setIndex] = useState(0);
  const [success, foreground] = useCSSVariable(['--color-success', '--color-foreground']) as (
    | string
    | undefined
  )[];

  useEffect(() => {
    if (index >= TRANSITION_MESSAGE_KEYS.length - 1) return;
    const timer = setTimeout(() => setIndex((i) => i + 1), MESSAGE_INTERVAL);
    return () => clearTimeout(timer);
  }, [index]);

  const isReady = index === TRANSITION_MESSAGE_KEYS.length - 1;

  return (
    <EmptyState size="lg" accessibilityLiveRegion="polite">
      <EmptyState.Header>
        <EmptyState.Media variant="icon" size="lg">
          {isReady ? (
            <CheckCircleIcon size={22} color={success} />
          ) : (
            <SparklesIcon size={22} color={foreground} />
          )}
        </EmptyState.Media>
        <EmptyState.Title>{t(TRANSITION_MESSAGE_KEYS[index])}</EmptyState.Title>
      </EmptyState.Header>
      <EmptyState.Content className="w-full max-w-xs">
        <Progress
          value={index + 1}
          maxValue={TRANSITION_MESSAGE_KEYS.length}
          color={isReady ? 'success' : 'primary'}
        />
      </EmptyState.Content>
    </EmptyState>
  );
}
