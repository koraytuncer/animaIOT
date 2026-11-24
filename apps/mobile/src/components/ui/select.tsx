import { ChevronDown } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Icon, Input, Text } from '@/components/ui';
import { OptionListSheet } from '@/components/widgets';
import { FIELD_CLASS } from '@/lib/styles';
import { cn } from '@/lib/utils';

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

/** Bottom sheet + arama ile açılan seçici. */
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
        accessibilityRole="button"
        accessibilityLabel={selectedLabel ?? resolvedPlaceholder}
        accessibilityState={{ disabled: !!disabled }}
        className={cn(FIELD_CLASS, 'flex-row items-center justify-between gap-2', disabled && 'opacity-50', className)}
      >
        <Text
          numberOfLines={1}
          className={cn('flex-1 text-base', selectedLabel ? 'text-foreground' : 'text-muted-foreground')}
        >
          {selectedLabel ?? resolvedPlaceholder}
        </Text>
        <Icon as={ChevronDown} size={16} className="text-muted-foreground" />
      </Pressable>

      <OptionListSheet
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          // Kapanınca arama sıfırlanır; bir sonraki açılışta tüm seçenekler görünür.
          if (!next) setQuery('');
        }}
        options={filtered.map((o) => ({ code: o.code, label: o.label }))}
        value={value}
        onSelect={onValueChange}
        emptyMessage={resolvedEmptyMessage}
        header={
          <View className="mb-3 flex-row items-center gap-2">
            <Input
              value={query}
              onChangeText={setQuery}
              placeholder={resolvedSearchPlaceholder}
              className="flex-1"
            />
            <Pressable onPress={() => setOpen(false)} hitSlop={8} accessibilityRole="button">
              <Text className="text-sm font-medium text-foreground">{t('actions.cancel')}</Text>
            </Pressable>
          </View>
        }
      />
    </>
  );
}
