import { ChevronRightIcon } from 'panelui-native';
import { Children, Fragment, isValidElement, type ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useColors } from './colors';

/** Satırlar arası ince çizgi — metin hizasından başlar (soldan girintili). */
export function RowSeparator() {
  return <View className="ml-4 h-px bg-border" />;
}

interface SectionProps {
  title?: string;
  /** Başlığın sağındaki sönük not (ör. "5 dk önce"). */
  note?: string;
  /** Grubun altındaki açıklama. */
  footer?: string;
  /** `sunken`: beyaz yüzeyin (sheet) içinde kullanılan gri grup. */
  tone?: 'card' | 'sunken';
  children: ReactNode;
}

/**
 * Gruplu liste — tasarım sisteminin ana yapı taşı. Başlık dışarıda, satırlar tek yuvarlak
 * yüzeyde; aralarına çizgi kendiliğinden girer. Kart içinde kart, gölge ya da çerçeve yok.
 */
export function Section({ title, note, footer, tone = 'card', children }: SectionProps) {
  const rows = Children.toArray(children).filter(isValidElement);

  return (
    <View className="gap-2">
      {title || note ? (
        <View className="flex-row items-baseline justify-between gap-3 px-4">
          {title ? (
            <Text accessibilityRole="header" className="flex-1 text-sm font-semibold text-muted-foreground">
              {title}
            </Text>
          ) : null}
          {note ? <Text className="text-xs text-muted-foreground">{note}</Text> : null}
        </View>
      ) : null}
      <View className={tone === 'sunken' ? 'overflow-hidden rounded-2xl bg-surface' : 'overflow-hidden rounded-2xl bg-card'}>
        {rows.map((row, index) => (
          <Fragment key={row.key ?? index}>
            {index > 0 ? <RowSeparator /> : null}
            {row}
          </Fragment>
        ))}
      </View>
      {footer ? <Text className="px-4 text-xs leading-4 text-muted-foreground">{footer}</Text> : null}
    </View>
  );
}

interface RowProps {
  title: string;
  subtitle?: string | null;
  /** Sağdaki sönük değer (etiket/değer satırı). */
  value?: string | null;
  /** Sağda, değerin yanına/yerine gelen özel içerik (ör. `StatusText`). */
  trailing?: ReactNode;
  /** Dokununca başka yere götüren satır. */
  chevron?: boolean;
  /** Satırın kendisi bir eylemse başlık rengi: birincil ya da geri alınamaz. */
  tone?: 'default' | 'primary' | 'destructive';
  onPress?: () => void;
  disabled?: boolean;
  selected?: boolean;
  accessibilityHint?: string;
}

const TITLE_TONE = {
  default: 'text-base text-foreground',
  primary: 'text-base font-medium text-primary',
  destructive: 'text-base font-medium text-destructive',
} as const;

/** Liste satırı — başlık (+ alt satır), sağda değer / özel içerik / ok. Süs ikonu almaz. */
export function Row({
  title,
  subtitle,
  value,
  trailing,
  chevron,
  tone = 'default',
  onPress,
  disabled,
  selected,
  accessibilityHint,
}: RowProps) {
  const colors = useColors();
  const label = [title, subtitle, value].filter(Boolean).join(', ');

  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress || disabled}
      accessible
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: !!disabled, selected }}
      className="min-h-12 flex-row items-center gap-3 px-4 py-3"
      style={({ pressed }) => ({
        backgroundColor: pressed && onPress ? colors.pressed : undefined,
        opacity: disabled ? 0.45 : 1,
      })}
    >
      <View className="flex-1 gap-0.5">
        <Text numberOfLines={1} className={TITLE_TONE[tone]}>
          {title}
        </Text>
        {subtitle ? (
          <Text numberOfLines={2} className="text-sm text-muted-foreground">
            {subtitle}
          </Text>
        ) : null}
      </View>
      {value ? (
        <Text numberOfLines={1} className="shrink text-right text-base text-muted-foreground">
          {value}
        </Text>
      ) : null}
      {trailing}
      {chevron ? <ChevronRightIcon size={16} color={colors.muted} /> : null}
    </Pressable>
  );
}

/**
 * `FlatList` içinde gruplu görünüm: her öğe kendi satırını bu sarmalayıcıyla verir; ilk/son
 * öğe köşeleri yuvarlar, aradakiler çizgiyle ayrılır (uzun listede `Section` yerine).
 */
export function GroupedItem({ index, count, children }: { index: number; count: number; children: ReactNode }) {
  const first = index === 0;
  const last = index === count - 1;

  return (
    <View className={`overflow-hidden bg-card ${first ? 'rounded-t-2xl' : ''} ${last ? 'rounded-b-2xl' : ''}`}>
      {first ? null : <RowSeparator />}
      {children}
    </View>
  );
}
