import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { Sprout } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Icon, Text } from '@/components/ui';

interface AuthScreenProps {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

/**
 * Giriş/kayıt çerçevesi — düz tasarım: form doğrudan arka plan üzerinde durur
 * (çerçeveli/gölgeli kart yok), alanlar `bg-secondary` dolguludur.
 */
export function AuthScreen({ title, subtitle, children, footer }: AuthScreenProps) {
  const { t } = useTranslation('common');

  return (
    <SafeAreaView className="flex-1 bg-background">
      <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerClassName="flex-grow justify-center px-6 py-10"
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View className="mb-8 items-center gap-3">
            <View className="h-16 w-16 items-center justify-center rounded-lg bg-primary">
              <Icon as={Sprout} size={30} className="text-primary-foreground" />
            </View>
            <View className="items-center gap-1">
              <Text className="text-2xl font-bold text-foreground">{t('appName')}</Text>
              <Text className="text-sm text-muted-foreground">{t('tagline')}</Text>
            </View>
          </View>

          <View className="mb-6 gap-1">
            <Text role="heading" className="text-xl font-semibold text-foreground">
              {title}
            </Text>
            {subtitle ? <Text className="text-sm text-muted-foreground">{subtitle}</Text> : null}
          </View>

          {children}

          {footer ? <View className="mt-8">{footer}</View> : null}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
