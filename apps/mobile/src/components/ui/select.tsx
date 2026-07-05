import { Ionicons } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import { FlatList, Modal, Pressable, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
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
  placeholder = 'Seçin',
  searchPlaceholder = 'Ara...',
  emptyMessage = 'Sonuç bulunamadı',
  disabled,
  className,
}: SelectProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');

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
          {selectedLabel ?? placeholder}
        </Text>
        <Ionicons name="chevron-expand" size={16} color="rgb(var(--muted-foreground))" />
      </Pressable>

      <Modal visible={open} animationType="slide" onRequestClose={() => setOpen(false)}>
        <SafeAreaView className="flex-1 bg-background">
          <View className="flex-row items-center gap-3 border-b border-border px-4 py-3">
            <Input
              autoFocus
              value={query}
              onChangeText={setQuery}
              placeholder={searchPlaceholder}
              className="flex-1"
            />
            <Pressable onPress={() => setOpen(false)}>
              <Text className="text-sm font-medium text-primary">Kapat</Text>
            </Pressable>
          </View>
          <FlatList
            data={filtered}
            keyExtractor={(item) => item.code}
            ListEmptyComponent={
              <Text className="p-4 text-center text-sm text-muted-foreground">{emptyMessage}</Text>
            }
            renderItem={({ item }) => (
              <Pressable
                onPress={() => {
                  onValueChange(item.code);
                  setQuery('');
                  setOpen(false);
                }}
                className={cn(
                  'flex-row items-center justify-between border-b border-border/50 px-4 py-3.5',
                  item.code === value && 'bg-accent',
                )}
              >
                <Text className="text-base text-foreground">{item.label}</Text>
                {item.code === value && (
                  <Ionicons name="checkmark" size={18} color="rgb(var(--primary))" />
                )}
              </Pressable>
            )}
          />
        </SafeAreaView>
      </Modal>
    </>
  );
}
