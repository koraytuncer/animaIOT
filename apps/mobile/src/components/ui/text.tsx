import { Text as RNText, type TextProps } from 'react-native';
import { cn } from '@/lib/utils';

/**
 * Ağırlık utility'sini (font-bold vb.) doğru Geist yüzüne eşler.
 * RN'de tek aile adı altında çok ağırlık kaydedilemediği için her ağırlık
 * ayrı aile adıyla (@expo-google-fonts/geist) yüklenir; fontWeight tek başına
 * (özellikle iOS'ta) doğru yüzü seçmez, bu yüzden fontFamily'i açıkça veririz.
 * Özelden genele sırayla kontrol edilir ('extrabold' > 'bold', 'semibold' > 'bold').
 */
function geistFamily(className?: string): string {
  const c = className ?? '';
  if (c.includes('font-thin')) return 'Geist_100Thin';
  if (c.includes('font-extralight')) return 'Geist_200ExtraLight';
  if (c.includes('font-light')) return 'Geist_300Light';
  if (c.includes('font-medium')) return 'Geist_500Medium';
  if (c.includes('font-semibold')) return 'Geist_600SemiBold';
  if (c.includes('font-extrabold')) return 'Geist_800ExtraBold';
  if (c.includes('font-black')) return 'Geist_900Black';
  if (c.includes('font-bold')) return 'Geist_700Bold';
  return 'Geist_400Regular';
}

export function Text({ className, style, ...props }: TextProps & { className?: string }) {
  return (
    <RNText
      className={cn('text-base text-foreground', className)}
      // Aile önce; çağıranın style'ı (ör. fontVariant/tabular-nums) korunur ve üstüne yazabilir.
      style={[{ fontFamily: geistFamily(className) }, style]}
      {...props}
    />
  );
}
