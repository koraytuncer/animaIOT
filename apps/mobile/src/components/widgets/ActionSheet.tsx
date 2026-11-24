import type { LucideIcon } from 'lucide-react-native';
import { Fragment, useRef } from 'react';
import { Pressable, View } from 'react-native';
import { Icon, Text } from '@/components/ui';
import { cn } from '@/lib/utils';
import { AppBottomSheet } from './AppBottomSheet';

export interface ActionSheetItem {
  key: string;
  label: string;
  icon: LucideIcon;
  /** Silme gibi geri alınamaz işlemler `destructive` tonunda gösterilir. */
  destructive?: boolean;
  disabled?: boolean;
  onPress: () => void;
}

interface ActionSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  actions: ActionSheetItem[];
}

/**
 * Satır aksiyonları için alttan açılan menü (düzenle / sil / ata ...).
 * Liste satırlarına sıkıştırılmış küçük ikon butonlarının yerine kullanılır.
 */
export function ActionSheet({ open, onOpenChange, title, actions }: ActionSheetProps) {
  // Seçilen aksiyon sheet tamamen kapandıktan sonra çalıştırılır (ardından Alert/başka sheet açılabilir).
  const pending = useRef<(() => void) | null>(null);
  // Kapanış animasyonu sürerken çağıran taraf seçimi sıfırlasa da içerik görünür kalsın diye
  // son açık haldeki başlık/aksiyonlar tutulur.
  const shown = useRef({ title, actions });
  if (open) shown.current = { title, actions };

  return (
    <AppBottomSheet
      open={open}
      onOpenChange={onOpenChange}
      title={shown.current.title}
      scrollable={false}
      onClosed={() => {
        const run = pending.current;
        pending.current = null;
        run?.();
      }}
    >
      <View className="overflow-hidden rounded-lg bg-secondary">
        {shown.current.actions.map((action, index) => (
          <Fragment key={action.key}>
            {index > 0 ? <View className="ml-12 h-hairline bg-border" /> : null}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={action.label}
              accessibilityState={{ disabled: !!action.disabled }}
              disabled={action.disabled}
              onPress={() => {
                pending.current = action.onPress;
                onOpenChange(false);
              }}
              className={cn('flex-row items-center gap-3 px-4 py-3.5 active:bg-border/60', action.disabled && 'opacity-50')}
            >
              <Icon
                as={action.icon}
                size={18}
                className={action.destructive ? 'text-destructive' : 'text-foreground'}
              />
              <Text className={cn('flex-1 text-base', action.destructive ? 'text-destructive' : 'text-foreground')}>
                {action.label}
              </Text>
            </Pressable>
          </Fragment>
        ))}
      </View>
    </AppBottomSheet>
  );
}
