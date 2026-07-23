import { ChevronRight } from 'lucide-react-native';
import type { LucideIcon } from 'lucide-react-native';
import { Pressable, View, type PressableProps } from 'react-native';
import { Icon, Separator, Text } from '@/components/ui';
import { cn } from '@/lib/utils';

interface ListRowProps extends Omit<PressableProps, 'children'> {
  title: string;
  subtitle?: string;
  icon?: LucideIcon;
  iconTintClassName?: string;
  iconColorClassName?: string;
  trailing?: React.ReactNode;
  showChevron?: boolean;
  className?: string;
}

/**
 * Native liste satırı — sol ikon rozeti, başlık/alt başlık, sağ aksesuar.
 * Kart DEĞİL: her satır tek başına border/gölge taşımaz, gruplar hairline ile ayrılır.
 * (iOS/Material "list row" deseni — kayıt listeleri için kart yerine bu kullanılır.)
 */
export function ListRow({
  title,
  subtitle,
  icon,
  iconTintClassName = 'bg-secondary',
  iconColorClassName = 'text-foreground',
  trailing,
  showChevron = false,
  className,
  ...props
}: ListRowProps) {
  return (
    <Pressable
      accessibilityRole="button"
      className={cn('flex-row items-center gap-3 px-4 py-3 active:bg-accent', className)}
      {...props}
    >
      {icon ? (
        <View className={cn('h-10 w-10 items-center justify-center rounded-md', iconTintClassName)}>
          <Icon as={icon} size={20} className={iconColorClassName} />
        </View>
      ) : null}
      <View className="min-w-0 flex-1 gap-0.5">
        <Text className="text-base font-medium text-foreground" numberOfLines={1}>
          {title}
        </Text>
        {subtitle ? (
          <Text className="text-sm text-muted-foreground" numberOfLines={1}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {trailing}
      {showChevron ? <Icon as={ChevronRight} size={18} className="text-muted-foreground" /> : null}
    </Pressable>
  );
}

/** Liste satırları arası ayraç — ikon rozetini geçecek şekilde içeriden hizalı (iOS tarzı). */
export function ListRowSeparator() {
  return <Separator className="ml-[68px]" />;
}
