import { Stack } from 'expo-router';
import type { ReactNode } from 'react';
import { Platform, Pressable, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColors } from './colors';

/**
 * Native başlık ayarları — başlığı platform çizer (iOS `UINavigationBar`, Android toolbar):
 * geri kaydırma, başlık geçişi ve büyük başlık işletim sistemine aittir. Stack layout'ları
 * `screenOptions` olarak bunu verir; ekranlar yalnız `ScreenHeader` ile başlık/aksiyon bildirir.
 */
export function useStackScreenOptions() {
  const colors = useColors();

  return {
    headerShown: true,
    headerShadowVisible: false,
    headerBackButtonDisplayMode: 'minimal' as const,
    headerTintColor: colors.primary,
    headerStyle: { backgroundColor: colors.background },
    headerTitleStyle: { color: colors.foreground, fontWeight: '600' as const },
    headerLargeTitleStyle: { color: colors.foreground },
    contentStyle: { backgroundColor: colors.background },
  };
}

interface ScreenHeaderProps {
  title: string;
  /** Sekme kökleri: iOS'ta büyük başlık (kaydırınca küçülür). Android'de standart toolbar. */
  large?: boolean;
  /** Başlığın sağındaki tek metin aksiyonu (`HeaderButton`) — ikon konmaz. */
  right?: ReactNode;
  left?: ReactNode;
}

/** Ekranın native başlığını bildirir; kendisi bir şey çizmez. */
export function ScreenHeader({ title, large = false, right, left }: ScreenHeaderProps) {
  return (
    <Stack.Screen
      options={{
        title,
        headerLargeTitle: large && Platform.OS === 'ios',
        headerRight: right ? () => right : undefined,
        headerLeft: left ? () => left : undefined,
      }}
    />
  );
}

interface HeaderButtonProps {
  label: string;
  onPress: () => void;
  disabled?: boolean;
}

/** Başlık aksiyonu — platform alışkanlığına uygun düz metin ("Ekle", "Vazgeç"). */
export function HeaderButton({ label, onPress, disabled }: HeaderButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      hitSlop={12}
      accessibilityRole="button"
      style={({ pressed }) => ({
        opacity: disabled ? 0.4 : pressed ? 0.5 : 1,
        // Native başlık kenar boşluğunu kendi verir; web önizlemedeki JS başlık vermez.
        marginHorizontal: Platform.OS === 'web' ? 16 : 0,
      })}
    >
      <Text className="text-base font-semibold text-primary">{label}</Text>
    </Pressable>
  );
}

/**
 * Ekranın tek kaydırılabilir alanı (ScrollView / FlatList) için ortak prop'lar:
 * native başlığın altına oturma, kenar boşlukları ve bölümler arası ritim.
 */
export function useScreenScroll(gap = 24) {
  const insets = useSafeAreaInsets();

  return {
    contentInsetAdjustmentBehavior: 'automatic' as const,
    showsVerticalScrollIndicator: false,
    keyboardShouldPersistTaps: 'handled' as const,
    contentContainerStyle: {
      flexGrow: 1,
      gap,
      paddingTop: 8,
      paddingHorizontal: 16,
      paddingBottom: insets.bottom + 32,
    },
  };
}
