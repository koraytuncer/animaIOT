import { useTranslation } from 'react-i18next';
import { LANGUAGES, type LanguageCode } from '@/i18n/config';
import { useLanguage } from '@/i18n/useLanguage';

import TrFlag from '@/assets/flags/tr.svg';
import AzFlag from '@/assets/flags/az.svg';
import EsFlag from '@/assets/flags/es.svg';
import RuFlag from '@/assets/flags/ru.svg';
import DeFlag from '@/assets/flags/de.svg';
import { Globe } from 'lucide-react-native';
import { View } from 'react-native';
import { Icon } from '@/components/ui';
import { OptionListSheet } from './OptionListSheet';

const FLAG_MAP: Partial<Record<LanguageCode, React.FC<{ width?: number; height?: number }>>> = {
  tr: TrFlag,
  az: AzFlag,
  es: EsFlag,
  ru: RuFlag,
  de: DeFlag,
};

function LanguageFlag({ code }: { code: LanguageCode }) {
  const Flag = FLAG_MAP[code];
  if (Flag) return <Flag width={26} height={18} />;
  return (
    <View className="h-[18px] w-[26px] items-center justify-center rounded bg-secondary">
      <Icon as={Globe} size={14} className="text-muted-foreground" />
    </View>
  );
}

interface LanguagePickerSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/** Ayarlar ekranı dil seçici bottom sheet. */
export function LanguagePickerSheet({ open, onOpenChange }: LanguagePickerSheetProps) {
  const { t } = useTranslation('common');
  const { current, changeLanguage } = useLanguage();

  const options = LANGUAGES.map((lang) => ({
    code: lang.code,
    label: t(`language.${lang.code}`),
    leading: <LanguageFlag code={lang.code} />,
  }));

  return (
    <OptionListSheet
      open={open}
      onOpenChange={onOpenChange}
      title={t('language.label')}
      options={options}
      value={current}
      onSelect={(code) => changeLanguage(code as LanguageCode)}
    />
  );
}
