import { ArrowLeft } from 'lucide-react-native';
import { Pressable, View } from 'react-native';
import { Icon, Text } from '@/components/ui';

/**
 * Ekranlar için tutarlı üst başlık — büyük başlık + opsiyonel alt metin ve sağ aksiyon.
 * `onBack` verilirse başlığın solunda geri oku çıkar (detay/form sayfaları için).
 * Web'deki PageHeader'ın mobil karşılığı.
 */
export function ScreenHeader({
  title,
  subtitle,
  right,
  onBack,
}: {
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
  onBack?: () => void;
}) {
  return (
    <View className="flex-row items-end justify-between px-4 pb-4 pt-2">
      <View className="flex-1 flex-row items-center gap-2">
        {onBack ? (
          <Pressable onPress={onBack} hitSlop={8} className="-ml-1 rounded-full p-1 active:bg-accent">
            <Icon as={ArrowLeft} size={24} className="text-foreground" />
          </Pressable>
        ) : null}
        <View className="flex-1">
          <Text className="text-2xl font-bold text-foreground">{title}</Text>
          {subtitle ? <Text className="mt-0.5 text-sm text-muted-foreground">{subtitle}</Text> : null}
        </View>
      </View>
      {right ? <View className="ml-3">{right}</View> : null}
    </View>
  );
}
