import { ChevronRight } from 'lucide-react-native';
import type { LucideIcon } from 'lucide-react-native';
import { Pressable, View, type PressableProps } from 'react-native';
import { Card, Icon, Text } from '@/components/ui';
import { softShadow } from '@/lib/styles';
import { cn } from '@/lib/utils';

interface ListRowCardProps extends Omit<PressableProps, 'children'> {
  title: string;
  subtitle?: string;
  icon: LucideIcon;
  iconTintClassName?: string;
  trailing?: React.ReactNode;
  showChevron?: boolean;
  className?: string;
}

/** Showcase list satırı — sol ikon rozeti, başlık/alt başlık, sağ aksiyon. */
export function ListRowCard({
  title,
  subtitle,
  icon,
  iconTintClassName = 'bg-secondary',
  trailing,
  showChevron = false,
  className,
  ...props
}: ListRowCardProps) {
  const content = (
    <Card style={softShadow} className={cn('p-4', className)}>
      <View className="flex-row items-center gap-3">
        <View className={cn('h-11 w-11 items-center justify-center rounded-2xl', iconTintClassName)}>
          <Icon as={icon} size={20} className="text-foreground" />
        </View>
        <View className="min-w-0 flex-1 gap-0.5">
          <Text className="text-base font-semibold text-foreground" numberOfLines={1}>
            {title}
          </Text>
          {subtitle ? (
            <Text className="text-xs text-muted-foreground" numberOfLines={1}>
              {subtitle}
            </Text>
          ) : null}
        </View>
        {trailing}
        {showChevron ? <Icon as={ChevronRight} size={18} className="text-muted-foreground" /> : null}
      </View>
    </Card>
  );

  if (props.onPress) {
    return (
      <Pressable accessibilityRole="button" {...props}>
        {content}
      </Pressable>
    );
  }

  return content;
}
