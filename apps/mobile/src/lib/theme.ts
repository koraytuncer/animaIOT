import { DarkTheme, DefaultTheme, type Theme } from 'expo-router/react-navigation';

const rgb = (triplet: string) => `rgb(${triplet})`;

/**
 * global.css ile senkron — navigasyon teması ve RN prop renkleri için tek kaynak.
 * Ham renk değeri yalnızca bu dosyada yazılır; bileşenler `useThemeColors()` üzerinden okur.
 */
export const THEME = {
  light: {
    background: rgb('255 255 255'),
    foreground: rgb('37 37 37'),
    card: rgb('255 255 255'),
    cardForeground: rgb('37 37 37'),
    popover: rgb('255 255 255'),
    popoverForeground: rgb('37 37 37'),
    primary: rgb('52 52 52'),
    primaryForeground: rgb('251 251 251'),
    secondary: rgb('247 247 247'),
    secondaryForeground: rgb('52 52 52'),
    muted: rgb('247 247 247'),
    mutedForeground: rgb('115 115 115'),
    accent: rgb('247 247 247'),
    accentForeground: rgb('52 52 52'),
    destructive: rgb('201 68 45'),
    success: rgb('74 144 78'),
    info: rgb('59 116 217'),
    warning: rgb('191 138 39'),
    border: rgb('235 235 235'),
    input: rgb('235 235 235'),
    ring: rgb('180 180 180'),
    /** Bottom sheet / modal arka plan karartması (opaklık animasyonla verilir). */
    overlay: rgb('0 0 0'),
  },
  dark: {
    background: rgb('37 37 37'),
    foreground: rgb('251 251 251'),
    card: rgb('52 52 52'),
    cardForeground: rgb('251 251 251'),
    popover: rgb('52 52 52'),
    popoverForeground: rgb('251 251 251'),
    primary: rgb('235 235 235'),
    primaryForeground: rgb('52 52 52'),
    secondary: rgb('68 68 68'),
    secondaryForeground: rgb('251 251 251'),
    muted: rgb('68 68 68'),
    mutedForeground: rgb('161 161 161'),
    accent: rgb('68 68 68'),
    accentForeground: rgb('251 251 251'),
    destructive: rgb('224 100 79'),
    success: rgb('118 189 122'),
    info: rgb('118 165 235'),
    warning: rgb('219 175 96'),
    border: rgb('59 59 59'),
    input: rgb('70 70 70'),
    ring: rgb('141 141 141'),
    overlay: rgb('0 0 0'),
  },
} as const;

export const NAV_THEME: Record<'light' | 'dark', Theme> = {
  light: {
    ...DefaultTheme,
    colors: {
      background: THEME.light.background,
      border: THEME.light.border,
      card: THEME.light.background,
      notification: THEME.light.destructive,
      primary: THEME.light.primary,
      text: THEME.light.foreground,
    },
  },
  dark: {
    ...DarkTheme,
    colors: {
      background: THEME.dark.background,
      border: THEME.dark.border,
      card: THEME.dark.background,
      notification: THEME.dark.destructive,
      primary: THEME.dark.primary,
      text: THEME.dark.foreground,
    },
  },
};
