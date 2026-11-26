import { useRouter } from 'expo-router';
import { Button, ChevronLeftIcon, ScrollHeader } from 'panelui-native';
import type { ReactElement, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

interface PageProps {
  title: string;
  /** Büyük başlığın altındaki sönük satır (sayı, konum, küpe no…). */
  description?: string;
  /** Büyük başlık bloğunda açıklamanın altına eklenen içerik (ör. durum rozeti). */
  meta?: ReactNode;
  /** Çubuğun sağ ucundaki kontroller — kaydırma boyunca erişilebilir kalır. */
  actions?: ReactNode;
  /** Verilirse çubuğun başına geri butonu konur (Stack üstündeki detay/form ekranları). */
  back?: boolean;
  /** Ekranın tek kaydırılabilir alanı (ScrollView / FlatList) — ScrollHeader'ın kuralı. */
  children: ReactElement;
}

/**
 * Ekran iskeleti — PanelUI `ScrollHeader`: büyük başlık kaydırıldıkça kompakt çubuğa devreder.
 * Sekme kökleri ve detay/form ekranları aynı kalıbı kullanır; içerik inset'ini ScrollHeader verir.
 */
export function Page({ title, description, meta, actions, back, children }: PageProps) {
  const { t } = useTranslation('common');
  const router = useRouter();

  return (
    <ScrollHeader className="flex-1">
      <ScrollHeader.Bar>
        {back ? (
          <Button
            size="icon"
            variant="ghost"
            onPress={() => router.back()}
            accessibilityLabel={t('actions.back')}
          >
            <ChevronLeftIcon size={22} />
          </Button>
        ) : null}
        <ScrollHeader.Title>{title}</ScrollHeader.Title>
        {actions ? <ScrollHeader.Actions>{actions}</ScrollHeader.Actions> : null}
      </ScrollHeader.Bar>

      <ScrollHeader.Large>
        <ScrollHeader.Title>{title}</ScrollHeader.Title>
        {description ? <ScrollHeader.Description>{description}</ScrollHeader.Description> : null}
        {meta}
      </ScrollHeader.Large>

      {children}
    </ScrollHeader>
  );
}
