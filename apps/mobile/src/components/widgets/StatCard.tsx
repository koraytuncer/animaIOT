import { View } from 'react-native';
import type { LucideIcon } from 'lucide-react-native';
import { Icon, Text } from '@/components/ui';
import { cn } from '@/lib/utils';

type StatTint = 'primary' | 'success' | 'warning' | 'info';

const tintBadge: Record<StatTint, string> = {
  primary: 'bg-background',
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
  className?: string;
}

/** Dashboard istatistik karosu — düz `bg-secondary` yüzey (gölge/çerçeve yok). */
export function StatCard({ icon, tint, label, value, footer, className }: StatCardProps) {
  return (
    <View
      accessible
      accessibilityLabel={`${label}: ${value}`}
      className={cn('w-[48%] gap-3 rounded-lg bg-secondary p-4', className)}
    >
      <View className={cn('h-10 w-10 items-center justify-center rounded-md', tintBadge[tint])}>
        <Icon as={icon} size={20} className={tintIcon[tint]} />
      </View>
      <Text className="text-3xl font-bold text-foreground" style={{ fontVariant: ['tabular-nums'] }}>
        {value}
      </Text>
      <View className="gap-0.5">
        <Text className="text-sm font-medium text-foreground">{label}</Text>
        {footer ? <Text className="text-xs text-muted-foreground">{footer}</Text> : null}
      </View>
    </View>
  );
}
