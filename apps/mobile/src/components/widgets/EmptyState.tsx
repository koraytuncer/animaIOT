import type { LucideIcon } from 'lucide-react-native';
import { View } from 'react-native';
import { Button, Icon, Text } from '@/components/ui';
import { cn } from '@/lib/utils';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

/** Showcase tarzı boş durum — ikon rozeti, başlık, açıklama ve opsiyonel CTA. */
export function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  onAction,
  className,
}: EmptyStateProps) {
  return (
    <View className={cn('items-center px-6 py-16', className)}>
      <View className="mb-5 h-16 w-16 items-center justify-center rounded-2xl bg-secondary">
        <Icon as={icon} size={28} className="text-muted-foreground" />
      </View>
      <Text className="text-center text-lg font-semibold text-foreground">{title}</Text>
      {description ? (
        <Text className="mt-2 max-w-xs text-center text-sm leading-5 text-muted-foreground">
          {description}
        </Text>
      ) : null}
      {actionLabel && onAction ? (
        <Button onPress={onAction} className="mt-6 min-w-[160px]">
          {actionLabel}
        </Button>
      ) : null}
    </View>
  );
}
