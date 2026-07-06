import { View } from 'react-native';
import { Text } from '@/components/ui';

/**
 * Ekranlar için tutarlı üst başlık — büyük başlık + opsiyonel alt metin ve sağ aksiyon.
 * Web'deki PageHeader'ın mobil karşılığı.
 */
export function ScreenHeader({
  title,
  subtitle,
  right,
}: {
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
}) {
  return (
    <View className="flex-row items-end justify-between px-4 pb-4 pt-2">
      <View className="flex-1">
        <Text className="text-2xl font-bold text-foreground">{title}</Text>
        {subtitle ? <Text className="mt-0.5 text-sm text-muted-foreground">{subtitle}</Text> : null}
      </View>
      {right ? <View className="ml-3">{right}</View> : null}
    </View>
  );
}
