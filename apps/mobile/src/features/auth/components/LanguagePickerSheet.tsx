import { BottomSheet, CheckIcon } from 'panelui-native';
import { useTranslation } from 'react-i18next';
import { LANGUAGES } from '@/i18n/config';
import { useLanguage } from '@/i18n/useLanguage';
import { Row, Section, useColors } from '@/ui';

interface LanguagePickerSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/** Uygulama dili seçimi — alttan açılan sayfada dil satırları; seçili dil işaretli. */
export function LanguagePickerSheet({ open, onOpenChange }: LanguagePickerSheetProps) {
  const { t } = useTranslation('common');
  const { current, changeLanguage } = useLanguage();
  const colors = useColors();

  return (
    <BottomSheet open={open} onOpenChange={onOpenChange}>
      <BottomSheet.Content>
        <BottomSheet.Header title={t('language.label')} />
        <BottomSheet.Body>
          <Section tone="sunken">
            {LANGUAGES.map((lang) => {
              const selected = lang.code === current;
              return (
                <Row
                  key={lang.code}
                  title={lang.label}
                  subtitle={t(`language.${lang.code}`)}
                  selected={selected}
                  trailing={selected ? <CheckIcon size={18} color={colors.primary} /> : undefined}
                  onPress={() => {
                    void changeLanguage(lang.code);
                    onOpenChange(false);
                  }}
                />
              );
            })}
          </Section>
        </BottomSheet.Body>
      </BottomSheet.Content>
    </BottomSheet>
  );
}
