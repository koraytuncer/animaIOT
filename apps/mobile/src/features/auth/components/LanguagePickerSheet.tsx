import { BottomSheet, CheckIcon, GlobeIcon, Item } from 'panelui-native';
import type { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { useCSSVariable } from 'uniwind';
import AzFlag from '@/assets/flags/az.svg';
import DeFlag from '@/assets/flags/de.svg';
import EsFlag from '@/assets/flags/es.svg';
import RuFlag from '@/assets/flags/ru.svg';
import TrFlag from '@/assets/flags/tr.svg';
import { LANGUAGES, type LanguageCode } from '@/i18n/config';
import { useLanguage } from '@/i18n/useLanguage';

const FLAG_MAP: Partial<Record<LanguageCode, FC<{ width?: number; height?: number }>>> = {
  tr: TrFlag,
  az: AzFlag,
  es: EsFlag,
  ru: RuFlag,
  de: DeFlag,
};

interface LanguagePickerSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/** Uygulama dili seçimi — PanelUI `BottomSheet` + `Item` satırları; seçili dil işaretli. */
export function LanguagePickerSheet({ open, onOpenChange }: LanguagePickerSheetProps) {
  const { t } = useTranslation('common');
  const { current, changeLanguage } = useLanguage();
  const [foreground, muted] = useCSSVariable(['--color-foreground', '--color-muted-foreground']) as (
    | string
    | undefined
  )[];

  return (
    <BottomSheet open={open} onOpenChange={onOpenChange}>
      <BottomSheet.Content>
        <BottomSheet.Header title={t('language.label')} />
        <BottomSheet.Body>
          <Item.Group>
            {LANGUAGES.map((lang) => {
              const Flag = FLAG_MAP[lang.code];
              const selected = lang.code === current;
              return (
                <Item
                  key={lang.code}
                  onPress={() => {
                    void changeLanguage(lang.code);
                    onOpenChange(false);
                  }}
                  accessibilityState={{ selected }}
                >
                  <Item.Media variant="image">
                    {Flag ? <Flag width={30} height={22} /> : <GlobeIcon size={20} color={muted} />}
                  </Item.Media>
                  <Item.Content>
                    <Item.Title>{t(`language.${lang.code}`)}</Item.Title>
                    <Item.Description>{lang.label}</Item.Description>
                  </Item.Content>
                  {selected ? (
                    <Item.Actions>
                      <CheckIcon size={18} color={foreground} />
                    </Item.Actions>
                  ) : null}
                </Item>
              );
            })}
          </Item.Group>
        </BottomSheet.Body>
      </BottomSheet.Content>
    </BottomSheet>
  );
}
