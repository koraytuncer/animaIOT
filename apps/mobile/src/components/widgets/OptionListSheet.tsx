import { Check } from 'lucide-react-native';
import { FlatList, Pressable, View } from 'react-native';
import { Icon, Text } from '@/components/ui';
import { AppBottomSheet } from './AppBottomSheet';

export interface OptionItem {
  code: string;
  label: string;
  /** Bayrak SVG bileşeni veya özel leading içerik */
  leading?: React.ReactNode;
}

interface OptionListSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  options: OptionItem[];
  value?: string;
  onSelect: (code: string) => void;
  emptyMessage?: string;
  header?: React.ReactNode;
}

/** Bottom sheet içinde seçenek listesi — dil, ülke, şehir seçicileri için ortak. */
export function OptionListSheet({
  open,
  onOpenChange,
  title,
  options,
  value,
  onSelect,
  emptyMessage,
  header,
}: OptionListSheetProps) {
  return (
    <AppBottomSheet open={open} onOpenChange={onOpenChange} title={title} scrollable={false}>
      {header}
      <FlatList
        data={options}
        keyExtractor={(item) => item.code}
        keyboardShouldPersistTaps="handled"
        className="max-h-[420px]"
        ListEmptyComponent={
          emptyMessage ? (
            <Text className="py-6 text-center text-sm text-muted-foreground">{emptyMessage}</Text>
          ) : null
        }
        renderItem={({ item }) => {
          const active = item.code === value;
          return (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={item.label}
              accessibilityState={{ selected: active }}
              onPress={() => {
                onSelect(item.code);
                onOpenChange(false);
              }}
              className="flex-row items-center gap-3 py-3.5 active:opacity-60"
            >
              {item.leading}
              <Text className={active ? 'flex-1 text-base font-medium text-foreground' : 'flex-1 text-base text-foreground'}>
                {item.label}
              </Text>
              {active ? <Icon as={Check} size={18} className="text-foreground" /> : null}
            </Pressable>
          );
        }}
        ItemSeparatorComponent={() => <View className="h-hairline bg-border" />}
      />
    </AppBottomSheet>
  );
}
