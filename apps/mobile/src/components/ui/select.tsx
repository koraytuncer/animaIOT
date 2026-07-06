import { Ionicons } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import { FlatList, Modal, Pressable, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useThemeColors } from '@/lib/colors';
import { cn } from '@/lib/utils';
import { Input } from './input';
import { Text } from './text';

export interface SelectOption {
  code: string;
  label: string;
}

interface SelectProps {
  value?: string;
  onValueChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  searchPlaceholder?: string;
  emptyMessage?: string;
  disabled?: boolean;
  className?: string;
}

/** Modal + arama listesi ile açılan basit seçici — web'deki SearchableSelect'in RN karşılığı. */
export function Select({
  value,
  onValueChange,
  options,
  placeholder,
  searchPlaceholder,
  emptyMessage,
  disabled,
  className,
}: SelectProps) {
  const { t } = useTranslation('common');
  const colors = useThemeColors();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');

  const resolvedPlaceholder = placeholder ?? t('countryPlaceholder');
  const resolvedSearchPlaceholder = searchPlaceholder ?? t('search.placeholder');
  const resolvedEmptyMessage = emptyMessage ?? t('status.noResults');

  const selectedLabel = options.find((o) => o.code === value)?.label;

  const filtered = useMemo(() => {
    if (!query.trim()) return options;
    const q = query.trim().toLowerCase();
    return options.filter((o) => o.label.toLowerCase().includes(q));
  }, [options, query]);

  return (
    <>
      <Pressable
        disabled={disabled}
        onPress={() => setOpen(true)}
        className={cn(
          'h-11 flex-row items-center justify-between rounded-md border border-input bg-background px-3',
          disabled && 'opacity-50',
          className,
        )}
      >
        <Text className={cn('text-base', selectedLabel ? 'text-foreground' : 'text-muted-foreground')}>
          {selectedLabel ?? resolvedPlaceholder}
        </Text>
        <Ionicons name="chevron-expand" size={16} color={colors.mutedForeground} />
      </Pressable>

      <Modal visible={open} transparent animationType="fade" statusBarTranslucent onRequestClose={() => setOpen(false)}>
        <View className="flex-1 justify-end">
          {/* Arka plan — dışına dokununca kapanır */}
          <Pressable className="absolute inset-0 bg-black/50" onPress={() => setOpen(false)} />

          {/* Sayfa */}
          <View className="max-h-[80%] rounded-t-2xl bg-card pb-8">
            <View className="items-center py-3">
              <View className="h-1 w-10 rounded-full bg-border" />
            </View>
            <View className="flex-row items-center gap-3 border-b border-border px-4 pb-3">
              <Input
                value={query}
                onChangeText={setQuery}
                placeholder={resolvedSearchPlaceholder}
                className="flex-1"
              />
              <Pressable onPress={() => setOpen(false)}>
                <Text className="text-sm font-medium text-primary">{t('actions.cancel')}</Text>
              </Pressable>
            </View>
            <FlatList
              data={filtered}
              keyExtractor={(item) => item.code}
              keyboardShouldPersistTaps="handled"
              ListEmptyComponent={
                <Text className="p-4 text-center text-sm text-muted-foreground">{resolvedEmptyMessage}</Text>
              }
              renderItem={({ item }) => (
                <Pressable
                  onPress={() => {
                    onValueChange(item.code);
                    setQuery('');
                    setOpen(false);
                  }}
                  className={cn(
                    'flex-row items-center justify-between border-b border-border/50 px-5 py-3.5',
                    item.code === value && 'bg-accent',
                  )}
                >
                  <Text className="text-base text-foreground">{item.label}</Text>
                  {item.code === value && <Ionicons name="checkmark" size={18} color={colors.primary} />}
                </Pressable>
              )}
            />
          </View>
        </View>
      </Modal>
    </>
  );
}
