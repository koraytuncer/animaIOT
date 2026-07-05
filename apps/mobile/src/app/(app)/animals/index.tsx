import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, FlatList, Pressable, View } from 'react-native';
import { Card, Text } from '@/components/ui';
import { cn } from '@/lib/utils';
import { useAnimals } from '@/features/animals/hooks/useAnimals';
import { useFarms } from '@/features/farms/hooks/useFarms';
import { useFarmStore } from '@/store/farmStore';

const STATUS_COLOR: Record<string, string> = {
  active: 'text-success',
  sick: 'text-destructive',
  sold: 'text-muted-foreground',
  dead: 'text-muted-foreground',
};

export default function AnimalsScreen() {
  const { t } = useTranslation('animals');
  const router = useRouter();
  const { data: farms } = useFarms();
  const activeFarmId = useFarmStore((s) => s.activeFarmId);
  const farmId = activeFarmId ?? farms?.[0]?._id;
  const { data: animals = [], isLoading } = useAnimals(farmId, { enabled: !!farmId });

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-background">
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-background p-4">
      <Text className="mb-4 text-2xl font-bold text-foreground">{t('title')}</Text>

      <FlatList
        data={animals}
        keyExtractor={(item) => item._id}
        contentContainerClassName="gap-3"
        ListEmptyComponent={<Text className="mt-8 text-center text-muted-foreground">{t('empty')}</Text>}
        renderItem={({ item }) => (
          <Pressable onPress={() => router.push(`/animals/${item._id}`)}>
            <Card>
              <View className="flex-row items-center justify-between">
                <View className="flex-1 gap-1">
                  <Text className="text-base font-semibold text-foreground">
                    {item.name || item.earTag}
                  </Text>
                  <Text className="text-xs text-muted-foreground">
                    {item.earTag} · {item.breed}
                  </Text>
                </View>
                <Text className={cn('text-sm font-medium', STATUS_COLOR[item.status])}>
                  {t(`status.${item.status}`)}
                </Text>
                <Ionicons name="chevron-forward" size={18} color="rgb(var(--muted-foreground))" />
              </View>
            </Card>
          </Pressable>
        )}
      />
    </View>
  );
}
