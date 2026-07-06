import { MaterialCommunityIcons } from '@expo/vector-icons';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { Text } from '@/components/ui';
import { useThemeColors } from '@/lib/colors';

interface AuthScreenProps {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

/**
 * Ortak markalı auth ekran çerçevesi — web'deki AuthLayout'un RN karşılığı.
 * Logo + başlık başlığı, form içeriğini saran kart ve alt bağlantı alanı sağlar.
 */
export function AuthScreen({ title, subtitle, children, footer }: AuthScreenProps) {
  const colors = useThemeColors();

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-background"
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerClassName="flex-grow justify-center px-6 py-10"
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Marka */}
        <View className="mb-8 items-center gap-3">
          <View className="h-16 w-16 items-center justify-center rounded-2xl bg-primary">
            <MaterialCommunityIcons name="cow" size={32} color={colors.primaryForeground} />
          </View>
          <Text className="text-xl font-bold text-foreground">HeyeIO</Text>
        </View>

        {/* Kart */}
        <View className="rounded-2xl border border-border bg-card p-6">
          <View className="mb-6 gap-1.5">
            <Text className="text-2xl font-bold text-card-foreground">{title}</Text>
            {subtitle ? <Text className="text-sm text-muted-foreground">{subtitle}</Text> : null}
          </View>
          {children}
        </View>

        {footer ? <View className="mt-6">{footer}</View> : null}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
