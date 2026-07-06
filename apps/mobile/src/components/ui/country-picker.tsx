import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { FlatList, Modal, Pressable, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { COUNTRIES, getCountryByCode } from '@/features/auth/constants/countries';
import { useThemeColors } from '@/lib/colors';
import { cn } from '@/lib/utils';
import { Input } from './input';
import { Text } from './text';

/** Ortak ülke seçim bottom-sheet'i — transparan overlay + alttan açılan liste. */
function CountryPickerModal({
  visible,
  selectedCode,
  onSelect,
  onClose,
  showPhoneCode = false,
}: {
  visible: boolean;
  selectedCode: string;
  onSelect: (code: string) => void;
  onClose: () => void;
  showPhoneCode?: boolean;
}) {
  const { t } = useTranslation('common');
  const colors = useThemeColors();

  return (
    <Modal visible={visible} transparent animationType="fade" statusBarTranslucent onRequestClose={onClose}>
      <View className="flex-1 justify-end">
        {/* Arka plan — dışına dokununca kapanır */}
        <Pressable className="absolute inset-0 bg-black/50" onPress={onClose} />

        {/* Sayfa */}
        <View className="max-h-[80%] rounded-t-2xl bg-card pb-8">
          <View className="items-center py-3">
            <View className="h-1 w-10 rounded-full bg-border" />
          </View>
          <FlatList
            data={COUNTRIES}
            keyExtractor={(item) => item.code}
            renderItem={({ item }) => {
              const Flag = item.Flag;
              const active = item.code === selectedCode;
              return (
                <Pressable
                  onPress={() => {
                    onSelect(item.code);
                    onClose();
                  }}
                  className={cn('flex-row items-center gap-3 px-5 py-3.5', active && 'bg-accent')}
                >
                  <Flag width={26} height={20} />
                  {showPhoneCode && <Text className="w-14 text-base text-foreground">{item.phoneCode}</Text>}
                  <Text className="flex-1 text-base text-foreground">{t(`countries.${item.code}`)}</Text>
                  {active && <Ionicons name="checkmark" size={18} color={colors.primary} />}
                </Pressable>
              );
            }}
          />
        </View>
      </View>
    </Modal>
  );
}

interface PhoneInputProps {
  /** Yerel numara (ülke kodu olmadan, yalnızca rakamlar). */
  value: string;
  onChangeText: (value: string) => void;
  onBlur?: () => void;
  /** Seçili ülke kodu (ör. 'TR'). */
  countryCode: string;
  onCountryChange: (code: string) => void;
  placeholder?: string;
}

/** Ülke kodu seçici + numara alanı — web'deki telefon Popover'ının RN karşılığı. */
export function PhoneInput({
  value,
  onChangeText,
  onBlur,
  countryCode,
  onCountryChange,
  placeholder,
}: PhoneInputProps) {
  const colors = useThemeColors();
  const [open, setOpen] = useState(false);
  const country = getCountryByCode(countryCode) ?? COUNTRIES[0];
  const Flag = country.Flag;

  return (
    <>
      <View className="flex-row">
        <Pressable
          onPress={() => setOpen(true)}
          className="h-11 flex-row items-center gap-1.5 rounded-l-md border border-r-0 border-input bg-background px-2.5"
        >
          <Flag width={22} height={16} />
          <Text className="text-sm text-foreground">{country.phoneCode}</Text>
          <Ionicons name="chevron-down" size={14} color={colors.mutedForeground} />
        </Pressable>
        <Input
          value={value}
          onChangeText={(text) => onChangeText(text.replace(/\D/g, ''))}
          onBlur={onBlur}
          placeholder={placeholder}
          keyboardType="phone-pad"
          className="flex-1 rounded-l-none"
        />
      </View>

      <CountryPickerModal
        visible={open}
        selectedCode={countryCode}
        onSelect={onCountryChange}
        onClose={() => setOpen(false)}
        showPhoneCode
      />
    </>
  );
}

interface CountrySelectProps {
  value: string;
  onValueChange: (code: string) => void;
  placeholder?: string;
}

/** Bayraklı ülke seçici — web'deki register ülke SearchableSelect'inin RN karşılığı. */
export function CountrySelect({ value, onValueChange, placeholder }: CountrySelectProps) {
  const { t } = useTranslation('common');
  const colors = useThemeColors();
  const [open, setOpen] = useState(false);
  const country = getCountryByCode(value);
  const Flag = country?.Flag;

  return (
    <>
      <Pressable
        onPress={() => setOpen(true)}
        className="h-11 flex-row items-center justify-between rounded-md border border-input bg-background px-3"
      >
        <View className="flex-1 flex-row items-center gap-2">
          {Flag ? <Flag width={22} height={16} /> : null}
          <Text className={cn('text-base', country ? 'text-foreground' : 'text-muted-foreground')}>
            {country ? t(`countries.${country.code}`) : (placeholder ?? t('countryPlaceholder'))}
          </Text>
        </View>
        <Ionicons name="chevron-expand" size={16} color={colors.mutedForeground} />
      </Pressable>

      <CountryPickerModal
        visible={open}
        selectedCode={value}
        onSelect={onValueChange}
        onClose={() => setOpen(false)}
      />
    </>
  );
}
