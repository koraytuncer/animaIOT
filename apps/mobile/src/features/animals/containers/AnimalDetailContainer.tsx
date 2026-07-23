import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft, Cpu, ImagePlus, Pencil, Trash2 } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { Alert, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Card, CardContent, Icon, Skeleton, Text } from '@/components/ui';
import { StatusBadge } from '@/components/widgets';
import { AnimalInfoCard } from '../components/AnimalInfoCard';
import { DeviceInfoCard } from '../components/DeviceInfoCard';
import { TelemetryGrid } from '../components/TelemetryGrid';
import { TelemetryHistoryChart } from '../components/TelemetryHistoryChart';
import { useAnimalTaxonomy } from '../hooks/useAnimalTaxonomy';
import { useAnimalDetail, useDeleteAnimal } from '../hooks/useAnimals';
import { useLiveTelemetry } from '../hooks/useLiveTelemetry';
import type { AnimalTelemetry } from '../types/animalDetailTypes';

const EMPTY_TELEMETRY: AnimalTelemetry = {
  animalActivity: 0,
  rumination: 0,
  bodyTemperature: 0,
  heartRate: 0,
  bloodOxygen: 0,
  updatedAt: new Date().toISOString(),
};

const STATUS_TONE = {
  active: 'success',
  sick: 'warning',
  dead: 'destructive',
  sold: 'muted',
} as const;

/** Hero üzerine binen yuvarlak aksiyon butonu (geri/düzenle/sil). */
function FloatingAction({
  icon,
  onPress,
  destructive = false,
}: {
  icon: typeof ArrowLeft;
  onPress: () => void;
  destructive?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      hitSlop={8}
      className="h-10 w-10 items-center justify-center rounded-full border border-border bg-background/90 active:opacity-70"
    >
      <Icon as={icon} size={18} className={destructive ? 'text-destructive' : 'text-foreground'} />
    </Pressable>
  );
}

function DetailSkeleton() {
  return (
    <View className="flex-1 bg-background">
      <Skeleton className="h-72 w-full rounded-none" />
      <View className="gap-4 p-4">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-40 w-full rounded-lg" />
        <View className="flex-row flex-wrap gap-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28 min-w-[46%] flex-1 rounded-lg" />
          ))}
        </View>
      </View>
    </View>
  );
}

/**
 * Hayvan detayı — referans yerleşim: tam genişlik görsel hero, üzerine binen yuvarlak
 * aksiyonlar, hero'nun üstüne kıvrılan içerik yüzeyi (üst köşe 20px — AppBottomSheet ile aynı chrome).
 */
export function AnimalDetailContainer() {
  const { t } = useTranslation('animals');
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, isLoading } = useAnimalDetail(id);
  const { data: taxonomy } = useAnimalTaxonomy();
  const deleteAnimal = useDeleteAnimal();

  const live = useLiveTelemetry(data?.telemetry ?? EMPTY_TELEMETRY);

  function confirmDelete() {
    if (!data) return;
    Alert.alert(t('deleteTitle'), t('deleteDescription'), [
      { text: t('common:actions.cancel'), style: 'cancel' },
      {
        text: t('common:actions.delete'),
        style: 'destructive',
        onPress: () =>
          deleteAnimal.mutate(data.animal._id, {
            onSuccess: () => router.back(),
          }),
      },
    ]);
  }

  if (isLoading || !data) return <DetailSkeleton />;

  const { animal, telemetry, device } = data;

  return (
    <View className="flex-1 bg-background">
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 32 }}>
        {/* Hero — görsel alanı (foto alanı hazır, yükleme özelliği eklenince gerçek görsel gelir) */}
        <View className="h-72 w-full items-center justify-center bg-muted">
          <View className="items-center gap-2">
            <Icon as={ImagePlus} size={36} className="text-muted-foreground" />
            <Text className="text-sm font-medium text-muted-foreground">{t('uploadImage')}</Text>
          </View>
        </View>

        {/* İçerik yüzeyi — hero'nun üstüne kıvrılır */}
        <View
          className="-mt-5 gap-4 bg-background px-4 pt-5"
          style={{ borderTopLeftRadius: 20, borderTopRightRadius: 20 }}
        >
          <View className="flex-row items-center justify-between gap-3">
            <View className="min-w-0 flex-1">
              <Text className="text-2xl font-bold text-foreground" numberOfLines={1}>
                {animal.name || animal.earTag}
              </Text>
              <Text className="text-sm text-muted-foreground">{animal.earTag}</Text>
            </View>
            <StatusBadge
              label={t(`status.${animal.status}`)}
              tone={STATUS_TONE[animal.status as keyof typeof STATUS_TONE] ?? 'muted'}
            />
          </View>

          <AnimalInfoCard animal={animal} taxonomy={taxonomy} />

          {device ? (
            <DeviceInfoCard device={device} />
          ) : (
            <Card>
              <CardContent className="items-center gap-2 py-8">
                <Icon as={Cpu} size={28} className="text-muted-foreground/50" />
                <Text className="text-sm text-muted-foreground">{t('devices:unassigned')}</Text>
              </CardContent>
            </Card>
          )}

          {telemetry ? (
            <TelemetryGrid data={live} />
          ) : (
            <Card>
              <CardContent className="items-center py-6">
                <Text className="text-sm text-muted-foreground">{t('noTelemetry')}</Text>
              </CardContent>
            </Card>
          )}

          {id ? <TelemetryHistoryChart animalId={id} /> : null}
        </View>
      </ScrollView>

      {/* Hero üzerine binen aksiyonlar */}
      <View
        className="absolute left-4 right-4 flex-row items-center justify-between"
        style={{ top: insets.top + 8 }}
      >
        <FloatingAction icon={ArrowLeft} onPress={() => router.back()} />
        <View className="flex-row gap-2">
          <FloatingAction icon={Pencil} onPress={() => router.push(`/animals/edit/${id}`)} />
          <FloatingAction icon={Trash2} onPress={confirmDelete} destructive />
        </View>
      </View>
    </View>
  );
}
