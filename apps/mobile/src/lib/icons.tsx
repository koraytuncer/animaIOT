import ViewOffIcon from '@hugeicons/core-free-icons/ViewOffIcon';
import { useIconColor } from 'panelui-native';
import { icon, type IconProps } from 'panelui-native/icons';
import { useCSSVariable } from 'uniwind';

const ViewOffGlyph = icon(ViewOffIcon, { size: 16, color: 'currentColor' });

/**
 * Uygulama ikon kullanmaz: sekme çubuğu platformun kendi ikonlarını çizer, satırlarda yalnız
 * yön oku / seçim işareti vardır. Buradaki tek glif işlevseldir — parola alanındaki "gizle"
 * (kütüphane yalnız açık gözü dışa aktarıyor). Süs amaçlı ikon eklenmez.
 * Renk: `color` prop'u → çevreleyen buton → sönük metin token'ı.
 */
export function EyeOffIcon({ color, ...props }: IconProps) {
  const inherited = useIconColor();
  const muted = useCSSVariable('--color-muted-foreground');
  return <ViewOffGlyph {...props} color={color ?? inherited ?? (typeof muted === 'string' ? muted : undefined)} />;
}
