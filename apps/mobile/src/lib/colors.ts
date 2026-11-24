/**
 * Tema renkleri — global.css ve lib/theme.ts ile senkron.
 *
 * RN prop'ları (ör. `placeholderTextColor`, ikon `color`, SVG `stroke`) className'deki
 * CSS değişkeni tabanlı renk ifadesini çözemez; bu yüzden gerçek renk değerleri THEME'den okunur.
 */
import { useColorScheme } from 'nativewind';
import { THEME } from '@/lib/theme';

type Palette = { readonly [K in keyof typeof THEME.light]: string };

function buildColors(palette: Palette) {
  return {
    ...palette,
    /**
     * Grafik serileri — web'deki gri `--chart-*` ölçeği küçük ekranda çok serili çizgide
     * ayırt edilemediği için mobilde semantik accent token'ları kullanılır.
     */
    chart1: palette.success,
    chart2: palette.warning,
    chart3: palette.destructive,
    chart4: palette.info,
    chart5: palette.mutedForeground,
  };
}

export const lightColors = buildColors(THEME.light);
export const darkColors: typeof lightColors = buildColors(THEME.dark);

export type ThemeColors = typeof lightColors;

/** Aktif renk şemasına göre tema renklerini döndürür (prop tabanlı renkler için). */
export function useThemeColors(): ThemeColors {
  const { colorScheme } = useColorScheme();
  return colorScheme === 'dark' ? darkColors : lightColors;
}
