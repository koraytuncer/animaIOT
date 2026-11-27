import type { ReactNode } from 'react';
import { Text, View } from 'react-native';

/** İstatistik karolarını yan yana dizer (2 sütun). */
export function StatGrid({ children }: { children: ReactNode }) {
  return <View className="flex-row gap-3">{children}</View>;
}

interface StatProps {
  label: string;
  value: string | number;
  caption?: string;
  /** Dikkat gerektiren değer (ör. hasta hayvan var) — alt satır uyarı renginde. */
  attention?: boolean;
}

/** Tek sayı karosu — etiket, büyük değer, alt satır. İkon ve renkli dolgu yok. */
export function Stat({ label, value, caption, attention }: StatProps) {
  return (
    <View
      accessible
      accessibilityLabel={[label, value, caption].filter(Boolean).join(', ')}
      className="flex-1 gap-1 rounded-2xl bg-card p-4"
    >
      <Text numberOfLines={1} className="text-sm text-muted-foreground">
        {label}
      </Text>
      <Text className="text-3xl font-bold text-foreground" style={{ fontVariant: ['tabular-nums'] }}>
        {value}
      </Text>
      {caption ? (
        <Text
          numberOfLines={1}
          className={attention ? 'text-xs font-medium text-warning-foreground' : 'text-xs text-muted-foreground'}
        >
          {caption}
        </Text>
      ) : null}
    </View>
  );
}
