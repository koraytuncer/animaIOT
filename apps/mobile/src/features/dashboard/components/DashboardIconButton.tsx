import type { LucideIcon } from 'lucide-react-native';
import { Pressable, View } from 'react-native';
import { Icon } from '@/components/ui';
import { softShadow } from '@/lib/styles';

interface DashboardIconButtonProps {
  icon: LucideIcon;
  onPress?: () => void;
  dot?: boolean;
}

export function DashboardIconButton({ icon, onPress, dot }: DashboardIconButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      hitSlop={8}
      style={softShadow}
      className="h-11 w-11 items-center justify-center rounded-full border border-border bg-card active:opacity-70"
    >
      <Icon as={icon} size={20} className="text-foreground" />
      {dot ? (
        <View className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full border border-card bg-destructive" />
      ) : null}
    </Pressable>
  );
}
