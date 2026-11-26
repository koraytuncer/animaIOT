import { Card, Typography } from 'panelui-native';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppMarkIcon } from '@/lib/icons';

interface AuthLayoutProps {
  title: string;
  subtitle?: string;
  children: ReactNode;
  /** Kartın üstünde, marka bloğunun altında (ör. onboarding `Steps`). */
  header?: ReactNode;
  /** Kartın altındaki satır (ör. "Hesabın yok mu? Kayıt ol"). */
  footer?: ReactNode;
}

/**
 * Giriş/kayıt/onboarding çerçevesi — uygulama adı + PanelUI `Card` (başlık, içerik, alt bant).
 * Alanlar klavyeden kendileri kaçar (`Input avoidKeyboard`); KeyboardAvoidingView gerekmez.
 */
export function AuthLayout({ title, subtitle, children, header, footer }: AuthLayoutProps) {
  const { t } = useTranslation('common');
  const insets = useSafeAreaInsets();

  return (
    <ScrollView
      className="flex-1"
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{
        flexGrow: 1,
        justifyContent: 'center',
        gap: 24,
        paddingTop: insets.top + 24,
        paddingBottom: insets.bottom + 24,
        paddingHorizontal: 16,
      }}
    >
      <View className="items-center gap-1">
        <AppMarkIcon size={32} />
        <Typography.Heading type="h3">{t('appName')}</Typography.Heading>
        <Typography.Paragraph type="small" muted>
          {t('tagline')}
        </Typography.Paragraph>
      </View>

      {header}

      <Card>
        <Card.Header>
          <Card.Title>{title}</Card.Title>
          {subtitle ? <Card.Description>{subtitle}</Card.Description> : null}
        </Card.Header>
        <Card.Content className="gap-4">{children}</Card.Content>
      </Card>

      {footer}
    </ScrollView>
  );
}
