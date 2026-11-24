import DateTimePicker, {
  DateTimePickerAndroid,
  type DateTimePickerEvent,
} from '@react-native-community/datetimepicker';
import { Calendar } from 'lucide-react-native';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Platform, Pressable, View } from 'react-native';
import { AppBottomSheet } from '@/components/widgets/AppBottomSheet';
import i18n from '@/i18n';
import { useThemeColors } from '@/lib/colors';
import { FIELD_CLASS } from '@/lib/styles';
import { cn } from '@/lib/utils';
import { Button } from './button';
import { Icon } from './icon';
import { Text } from './text';

interface DatePickerProps {
  /** ISO tarih dizesi 'YYYY-MM-DD' (boş = seçilmemiş). */
  value?: string;
  onChange: (value: string) => void;
  placeholder?: string;
  /** Varsayılan: bugün (gelecek tarih seçilemez). */
  maximumDate?: Date;
  minimumDate?: Date;
  disabled?: boolean;
  className?: string;
}

/** Date → 'YYYY-MM-DD' (yerel saat; UTC kaymasını önler). */
function toISODate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/** 'YYYY-MM-DD' → yerel gün başlangıcı (new Date('YYYY-MM-DD') UTC sayar, bir gün kayabilir). */
function parseDate(value?: string): Date {
  if (value) {
    const [y, m, d] = value.slice(0, 10).split('-').map(Number);
    const local = new Date(y, (m ?? 1) - 1, d ?? 1);
    if (!Number.isNaN(local.getTime())) return local;
  }
  return new Date();
}

/**
 * Native tarih seçici — RNR'de yerleşik yok, @react-native-community/datetimepicker sarmalanır.
 * Android'de native diyalog imperatif açılır; iOS'ta alttan spinner + onay.
 * Değer her zaman geçerli ISO 8601 ('YYYY-MM-DD') olarak döner.
 */
export function DatePicker({
  value,
  onChange,
  placeholder,
  maximumDate,
  minimumDate,
  disabled,
  className,
}: DatePickerProps) {
  const { t } = useTranslation('common');
  const colors = useThemeColors();
  const [iosOpen, setIosOpen] = useState(false);
  const [iosTemp, setIosTemp] = useState<Date>(() => parseDate(value));

  const max = maximumDate ?? new Date();
  const display = value ? parseDate(value).toLocaleDateString(i18n.language) : (placeholder ?? '');

  function openAndroid() {
    DateTimePickerAndroid.open({
      value: parseDate(value),
      mode: 'date',
      maximumDate: max,
      minimumDate,
      onChange: (event: DateTimePickerEvent, selected?: Date) => {
        if (event.type === 'set' && selected) onChange(toISODate(selected));
      },
    });
  }

  function onPress() {
    if (disabled) return;
    if (Platform.OS === 'android') {
      openAndroid();
    } else {
      setIosTemp(parseDate(value));
      setIosOpen(true);
    }
  }

  return (
    <>
      <Pressable
        disabled={disabled}
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={value ? display : placeholder}
        className={cn(FIELD_CLASS, 'flex-row items-center justify-between', disabled && 'opacity-50', className)}
      >
        <Text className={cn('text-base', value ? 'text-foreground' : 'text-muted-foreground')} numberOfLines={1}>
          {display}
        </Text>
        <Icon as={Calendar} size={16} className="text-muted-foreground" />
      </Pressable>

      {Platform.OS === 'ios' ? (
        <AppBottomSheet open={iosOpen} onOpenChange={setIosOpen} scrollable={false}>
          <View className="gap-2">
            <DateTimePicker
              value={iosTemp}
              mode="date"
              display="spinner"
              maximumDate={max}
              minimumDate={minimumDate}
              onChange={(_e: DateTimePickerEvent, d?: Date) => d && setIosTemp(d)}
              textColor={colors.foreground}
            />
            <Button
              onPress={() => {
                onChange(toISODate(iosTemp));
                setIosOpen(false);
              }}
            >
              {t('actions.confirm')}
            </Button>
          </View>
        </AppBottomSheet>
      ) : null}
    </>
  );
}
