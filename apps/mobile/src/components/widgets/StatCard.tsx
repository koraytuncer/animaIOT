import { View } from 'react-native';
import type { LucideIcon } from 'lucide-react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Icon, Text } from '@/components/ui';
import { softShadow } from '@/lib/styles';
import { cn } from '@/lib/utils';

type StatTint = 'primary' | 'success' | 'warning' | 'info';

const tintBadge: Record<StatTint, string> = {
  primary: 'bg-secondary',
  success: 'bg-success/10',
  warning: 'bg-warning/10',
  info: 'bg-info/10',
};

const tintIcon: Record<StatTint, string> = {
  primary: 'text-foreground',
  success: 'text-success',
  warning: 'text-warning',
  info: 'text-info',
};

interface StatCardProps {
  icon: LucideIcon;
  tint: StatTint;
  label: string;
  value: number | string;
  footer?: string;
  delay?: number;
  className?: string;
}

/** Dashboard istatistik kartı — showcase grid için paylaşılan widget. */
export function StatCard({ icon, tint, label, value, footer, delay = 0, className }: StatCardProps) {
  return (
    <Animated.View entering={FadeInDown.duration(400).delay(delay)} className={cn('w-[48%]', className)}>
      <View style={softShadow} className="gap-3 rounded-3xl border border-border bg-card p-4">
        <View className={cn('h-11 w-11 items-center justify-center rounded-2xl', tintBadge[tint])}>
          <Icon as={icon} size={22} className={tintIcon[tint]} />
        </View>
        <Text className="text-3xl font-bold text-foreground" style={{ fontVariant: ['tabular-nums'] }}>
          {value}
        </Text>
        <View className="gap-0.5">
          <Text className="text-sm font-medium text-foreground">{label}</Text>
          {footer ? <Text className="text-xs text-muted-foreground">{footer}</Text> : null}
        </View>
      </View>
    </Animated.View>
  );
}
