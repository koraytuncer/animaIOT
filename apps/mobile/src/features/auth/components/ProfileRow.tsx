import { ChevronRight } from 'lucide-react-native';
import { Pressable, View } from 'react-native';
import { Icon, Text } from '@/components/ui';

interface ProfileRowProps {
  icon: React.ComponentProps<typeof Icon>['as'];
  label: string;
  value?: string;
  onPress?: () => void;
}

export function ProfileRow({ icon, label, value, onPress }: ProfileRowProps) {
  const content = (
    <View className="flex-row items-center gap-3 px-4 py-3">
      <View className="h-9 w-9 items-center justify-center rounded-md bg-secondary">
        <Icon as={icon} size={16} className="text-muted-foreground" />
      </View>
      <View className="min-w-0 flex-1">
        <Text className="text-xs text-muted-foreground">{label}</Text>
        <Text className="text-sm font-medium text-foreground" numberOfLines={1}>
          {value || '—'}
        </Text>
      </View>
      {onPress ? <Icon as={ChevronRight} size={16} className="text-muted-foreground" /> : null}
    </View>
  );

  if (onPress) {
    return (
      <Pressable onPress={onPress} className="active:opacity-70">
        {content}
      </Pressable>
    );
  }

  return content;
}
