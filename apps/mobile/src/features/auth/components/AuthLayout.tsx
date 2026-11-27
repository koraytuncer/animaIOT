import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface AuthLayoutProps {
  title: string;
  subtitle?: string;
  children: ReactNode;
  /** Başlığın üstünde, marka satırının altında (ör. onboarding `Steps`). */
  header?: ReactNode;
  /** Formun altındaki satır (ör. "Hesabın yok mu? Kayıt ol"). */
  footer?: ReactNode;
}

/**
 * Giriş/kayıt/onboarding çerçevesi — düz beyaz sayfa: marka adı, büyük başlık, alanlar.
 * Kart/çerçeve yok; form ekranın kendisidir. Alanlar klavyeden kendileri kaçar
 * (`Input avoidKeyboard`); KeyboardAvoidingView gerekmez.
 */
export function AuthLayout({ title, subtitle, children, header, footer }: AuthLayoutProps) {
  const { t } = useTranslation('common');
  const insets = useSafeAreaInsets();

  return (
    <ScrollView
      className="flex-1 bg-card"
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{
        flexGrow: 1,
        gap: 28,
        paddingTop: insets.top + 32,
        paddingBottom: insets.bottom + 24,
        paddingHorizontal: 24,
      }}
    >
      <Text className="text-base font-bold text-primary">{t('appName')}</Text>

      {header}

      <View className="gap-2">
        <Text accessibilityRole="header" className="text-3xl font-bold text-foreground">
          {title}
        </Text>
        {subtitle ? <Text className="text-base leading-6 text-muted-foreground">{subtitle}</Text> : null}
      </View>

      <View className="gap-4">{children}</View>

      {footer}
    </ScrollView>
  );
}
