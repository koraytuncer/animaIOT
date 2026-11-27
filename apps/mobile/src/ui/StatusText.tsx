import { Text, View } from 'react-native';

export type StatusTone = 'success' | 'warning' | 'destructive' | 'muted' | 'primary';

const DOT: Record<StatusTone, string> = {
  success: 'bg-success',
  warning: 'bg-warning',
  destructive: 'bg-destructive',
  muted: 'bg-muted-foreground',
  primary: 'bg-primary',
};

const LABEL: Record<StatusTone, string> = {
  success: 'text-success-foreground',
  warning: 'text-warning-foreground',
  destructive: 'text-destructive-foreground',
  muted: 'text-muted-foreground',
  primary: 'text-primary',
};

/** Durum göstergesi — renkli nokta + metin. Dolgulu rozet yerine; satırı kalabalıklaştırmaz. */
export function StatusText({ tone, children }: { tone: StatusTone; children: string }) {
  return (
    <View className="flex-row items-center gap-1.5">
      <View className={`h-2 w-2 rounded-full ${DOT[tone]}`} />
      <Text className={`text-sm font-medium ${LABEL[tone]}`}>{children}</Text>
    </View>
  );
}
