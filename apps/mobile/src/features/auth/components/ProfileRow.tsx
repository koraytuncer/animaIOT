import { ChevronRight } from 'lucide-react-native';
import { Pressable, View } from 'react-native';
import { Icon, Text } from '@/components/ui';

interface ProfileRowProps {
  icon: React.ComponentProps<typeof Icon>['as'];
  label: string;
  value?: string;
  onPress?: () => void;
}

/** Ayarlar satırı — `ListGroup` içinde kullanılır (yüzey ve ayırıcıyı grup verir). */
export function ProfileRow({ icon, label, value, onPress }: ProfileRowProps) {
  const content = (
    <View className="flex-row items-center gap-3 bg-secondary px-4 py-3">
      <View className="h-10 w-10 items-center justify-center rounded-md bg-background">
        <Icon as={icon} size={18} className="text-foreground" />
      </View>
      <View className="min-w-0 flex-1">
        <Text className="text-xs text-muted-foreground">{label}</Text>
        <Text className="text-sm font-medium text-foreground" numberOfLines={1}>
          {value || '—'}
        </Text>
      </View>
      {onPress ? <Icon as={ChevronRight} size={18} className="text-muted-foreground" /> : null}
    </View>
  );

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${value || '—'}`}
        className="active:opacity-70"
      >
        {content}
      </Pressable>
    );
  }

  return (
    <View accessible accessibilityLabel={`${label}: ${value || '—'}`}>
      {content}
    </View>
  );
}
