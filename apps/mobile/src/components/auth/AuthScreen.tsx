import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { Sprout } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { Card, Icon, Text } from '@/components/ui';

interface AuthScreenProps {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

/**
 * Minimal login showcase — NativeLaunch tarzı sade, ferah auth çerçevesi.
 */
export function AuthScreen({ title, subtitle, children, footer }: AuthScreenProps) {
  const { t } = useTranslation('common');

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-background"
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerClassName="flex-grow justify-center px-6 py-12"
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View className="mb-10 items-center gap-4">
          <View className="h-20 w-20 items-center justify-center rounded-lg bg-primary">
            <Icon as={Sprout} size={36} className="text-primary-foreground" />
          </View>
          <View className="items-center gap-1">
            <Text className="text-2xl font-bold text-foreground">HeyeIO</Text>
            <Text className="text-sm text-muted-foreground">{t('tagline')}</Text>
          </View>
        </View>

        <Card className="p-6">
          <View className="mb-6 gap-1">
            <Text className="text-2xl font-bold text-card-foreground">{title}</Text>
            {subtitle ? <Text className="text-sm text-muted-foreground">{subtitle}</Text> : null}
          </View>
          {children}
        </Card>

        {footer ? <View className="mt-8">{footer}</View> : null}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
