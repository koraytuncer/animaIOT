import { useCSSVariable } from 'uniwind';

/**
 * Token'ların JS değerleri — className'in ulaşamadığı yerler için (native başlık, sekme çubuğu,
 * RefreshControl, basılı satır rengi). Kaynak tek: `global.css`; burada ham renk yazılmaz.
 */
export function useColors() {
  const [background, card, foreground, muted, primary, border, pressed, destructive] = useCSSVariable([
    '--color-background',
    '--color-card',
    '--color-foreground',
    '--color-muted-foreground',
    '--color-primary',
    '--color-border',
    '--color-secondary',
    '--color-destructive',
  ]) as (string | undefined)[];

  return { background, card, foreground, muted, primary, border, pressed, destructive };
}
