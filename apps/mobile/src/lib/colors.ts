/**
 * Tema renkleri — global.css'teki CSS değişkenlerinin JS karşılığı.
 *
 * RN prop'ları (ör. `placeholderTextColor`, Ionicons `color`) className içindeki
 * `rgb(var(--token))` ifadesini çözemez; bu yüzden gerçek renk değerleri burada
 * tekrar tanımlanır. Değerler global.css ile birebir senkron tutulmalıdır.
 */
import { useColorScheme } from 'nativewind';

const rgb = (triplet: string) => `rgb(${triplet})`;

export const lightColors = {
  background: rgb('255 255 255'),
  foreground: rgb('37 37 37'),
  card: rgb('255 255 255'),
  cardForeground: rgb('37 37 37'),
  primary: rgb('52 52 52'),
  primaryForeground: rgb('251 251 251'),
  secondary: rgb('247 247 247'),
  secondaryForeground: rgb('52 52 52'),
  muted: rgb('247 247 247'),
  mutedForeground: rgb('141 141 141'),
  accent: rgb('247 247 247'),
  accentForeground: rgb('52 52 52'),
  destructive: rgb('201 68 45'),
  success: rgb('74 144 78'),
  info: rgb('59 116 217'),
  warning: rgb('191 138 39'),
  border: rgb('235 235 235'),
  input: rgb('235 235 235'),
  ring: rgb('180 180 180'),
};

export const darkColors: typeof lightColors = {
  background: rgb('37 37 37'),
  foreground: rgb('251 251 251'),
  card: rgb('52 52 52'),
  cardForeground: rgb('251 251 251'),
  primary: rgb('235 235 235'),
  primaryForeground: rgb('52 52 52'),
  secondary: rgb('68 68 68'),
  secondaryForeground: rgb('251 251 251'),
  muted: rgb('68 68 68'),
  mutedForeground: rgb('180 180 180'),
  accent: rgb('68 68 68'),
  accentForeground: rgb('251 251 251'),
  destructive: rgb('224 100 79'),
  success: rgb('118 189 122'),
  info: rgb('118 165 235'),
  warning: rgb('219 175 96'),
  border: rgb('255 255 255'),
  input: rgb('255 255 255'),
  ring: rgb('141 141 141'),
};

export type ThemeColors = typeof lightColors;

/** Aktif renk şemasına göre tema renklerini döndürür (prop tabanlı renkler için). */
export function useThemeColors(): ThemeColors {
  const { colorScheme } = useColorScheme();
  return colorScheme === 'dark' ? darkColors : lightColors;
}
