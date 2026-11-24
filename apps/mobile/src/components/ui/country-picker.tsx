import { ChevronDown } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Icon, Input, Text } from '@/components/ui';
import { OptionListSheet } from '@/components/widgets';
import { COUNTRIES, getCountryByCode } from '@/features/auth/constants/countries';
import { FIELD_CLASS } from '@/lib/styles';
import { cn } from '@/lib/utils';

function CountryPickerSheet({
  open,
  onOpenChange,
  selectedCode,
  onSelect,
  showPhoneCode = false,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedCode: string;
  onSelect: (code: string) => void;
  showPhoneCode?: boolean;
}) {
  const { t } = useTranslation('common');

  const options = COUNTRIES.map((item) => {
    const Flag = item.Flag;
    return {
      code: item.code,
      label: showPhoneCode
        ? `${item.phoneCode} · ${t(`countries.${item.code}`)}`
        : t(`countries.${item.code}`),
      leading: <Flag width={26} height={20} />,
    };
  });

  return (
    <OptionListSheet
      open={open}
      onOpenChange={onOpenChange}
      title={t('countryPlaceholder')}
      options={options}
      value={selectedCode}
      onSelect={onSelect}
    />
  );
}

interface PhoneInputProps {
  value: string;
  onChangeText: (value: string) => void;
  onBlur?: () => void;
  countryCode: string;
  onCountryChange: (code: string) => void;
  placeholder?: string;
}

export function PhoneInput({
  value,
  onChangeText,
  onBlur,
  countryCode,
  onCountryChange,
  placeholder,
}: PhoneInputProps) {
  const { t } = useTranslation('common');
  const [open, setOpen] = useState(false);
  const country = getCountryByCode(countryCode) ?? COUNTRIES[0];
  const Flag = country.Flag;

  return (
    <>
      <View className="flex-row">
        <Pressable
          onPress={() => setOpen(true)}
          accessibilityRole="button"
          accessibilityLabel={`${t('countryPlaceholder')}: ${country.phoneCode}`}
          className="mr-2 h-11 flex-row items-center gap-1.5 rounded-md bg-secondary px-2.5"
        >
          <Flag width={22} height={16} />
          <Text className="text-sm text-foreground">{country.phoneCode}</Text>
          <Icon as={ChevronDown} size={14} className="text-muted-foreground" />
        </Pressable>
        <Input
          value={value}
          onChangeText={(text) => onChangeText(text.replace(/\D/g, ''))}
          onBlur={onBlur}
          placeholder={placeholder}
          keyboardType="phone-pad"
          className="flex-1"
        />
      </View>

      <CountryPickerSheet
        open={open}
        onOpenChange={setOpen}
        selectedCode={countryCode}
        onSelect={onCountryChange}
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

export function CountrySelect({ value, onValueChange, placeholder }: CountrySelectProps) {
  const { t } = useTranslation('common');
  const [open, setOpen] = useState(false);
  const country = getCountryByCode(value);
  const Flag = country?.Flag;

  return (
    <>
      <Pressable
        onPress={() => setOpen(true)}
        accessibilityRole="button"
        accessibilityLabel={country ? t(`countries.${country.code}`) : (placeholder ?? t('countryPlaceholder'))}
        className={cn(FIELD_CLASS, 'flex-row items-center justify-between')}
      >
        <View className="flex-1 flex-row items-center gap-2">
          {Flag ? <Flag width={22} height={16} /> : null}
          <Text className={cn('text-base', country ? 'text-foreground' : 'text-muted-foreground')}>
            {country ? t(`countries.${country.code}`) : (placeholder ?? t('countryPlaceholder'))}
          </Text>
        </View>
        <Icon as={ChevronDown} size={16} className="text-muted-foreground" />
      </Pressable>

      <CountryPickerSheet
        open={open}
        onOpenChange={setOpen}
        selectedCode={value}
        onSelect={onValueChange}
      />
    </>
  );
}
