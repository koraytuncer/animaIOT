/**
 * Tema renkleri — global.css ve lib/theme.ts ile senkron.
 *
 * RN prop'ları (ör. `placeholderTextColor`, Ionicons `color`) className içindeki
 * `rgb(var(--token))` ifadesini çözemez; bu yüzden gerçek renk değerleri burada tutulur.
 */
import { useColorScheme } from 'nativewind';
import { THEME } from '@/lib/theme';

export const lightColors = {
  background: THEME.light.background,
  foreground: THEME.light.foreground,
  card: THEME.light.card,
  cardForeground: THEME.light.cardForeground,
  primary: THEME.light.primary,
  primaryForeground: THEME.light.primaryForeground,
  secondary: THEME.light.secondary,
  secondaryForeground: THEME.light.secondaryForeground,
  muted: THEME.light.muted,
  mutedForeground: THEME.light.mutedForeground,
  accent: THEME.light.accent,
  accentForeground: THEME.light.accentForeground,
  destructive: THEME.light.destructive,
  success: THEME.light.success,
  info: THEME.light.info,
  warning: THEME.light.warning,
  border: THEME.light.border,
  input: THEME.light.input,
  ring: THEME.light.ring,
};

export const darkColors: typeof lightColors = {
  background: THEME.dark.background,
  foreground: THEME.dark.foreground,
  card: THEME.dark.card,
  cardForeground: THEME.dark.cardForeground,
  primary: THEME.dark.primary,
  primaryForeground: THEME.dark.primaryForeground,
  secondary: THEME.dark.secondary,
  secondaryForeground: THEME.dark.secondaryForeground,
  muted: THEME.dark.muted,
  mutedForeground: THEME.dark.mutedForeground,
  accent: THEME.dark.accent,
  accentForeground: THEME.dark.accentForeground,
  destructive: THEME.dark.destructive,
  success: THEME.dark.success,
  info: THEME.dark.info,
  warning: THEME.dark.warning,
  border: THEME.dark.border,
  input: THEME.dark.input,
  ring: THEME.dark.ring,
};

export type ThemeColors = typeof lightColors;

/** Aktif renk şemasına göre tema renklerini döndürür (prop tabanlı renkler için). */
export function useThemeColors(): ThemeColors {
  const { colorScheme } = useColorScheme();
  return colorScheme === 'dark' ? darkColors : lightColors;
}
