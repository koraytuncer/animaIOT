import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft, Cpu, Pencil, Trash2 } from 'lucide-react-native';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Pressable, ScrollView, View } from 'react-native';
import { Card, CardContent, Icon, Skeleton, Text } from '@/components/ui';
import { TAB_BAR_CONTENT_INSET } from '@/lib/styles';
import { AnimalFormSheet } from '@/features/animals/components/AnimalFormSheet';
import { AnimalInfoCard } from '@/features/animals/components/AnimalInfoCard';
import { DeviceInfoCard } from '@/features/animals/components/DeviceInfoCard';
import { TelemetryGrid } from '@/features/animals/components/TelemetryGrid';
import { TelemetryHistoryChart } from '@/features/animals/components/TelemetryHistoryChart';
import { useAnimalTaxonomy } from '@/features/animals/hooks/useAnimalTaxonomy';
import { useAnimalDetail, useDeleteAnimal } from '@/features/animals/hooks/useAnimals';
import { useLiveTelemetry } from '@/features/animals/hooks/useLiveTelemetry';
import type { AnimalTelemetry } from '@/features/animals/types/animalDetailTypes';
import { useFarms } from '@/features/farms/hooks/useFarms';
import { useFarmStore } from '@/store/farmStore';

const EMPTY_TELEMETRY: AnimalTelemetry = {
  animalActivity: 0,
  rumination: 0,
  bodyTemperature: 0,
  heartRate: 0,
  bloodOxygen: 0,
  updatedAt: new Date().toISOString(),
};

function DetailSkeleton() {
  return (
    <View className="flex-1 bg-background p-4">
      <Skeleton className="mb-4 h-8 w-40" />
      <Skeleton className="mb-4 h-64 w-full rounded-2xl" />
      <View className="flex-row flex-wrap gap-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-28 min-w-[46%] flex-1 rounded-2xl" />
        ))}
      </View>
    </View>
  );
}

export default function AnimalDetailScreen() {
  const { t } = useTranslation('animals');
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, isLoading } = useAnimalDetail(id);
  const { data: taxonomy } = useAnimalTaxonomy();
  const { data: farms } = useFarms();
  const activeFarmId = useFarmStore((s) => s.activeFarmId);
  const farmId = activeFarmId ?? farms?.[0]?._id;
  const deleteAnimal = useDeleteAnimal();
  const [formOpen, setFormOpen] = useState(false);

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
      <ScrollView
        contentContainerClassName="gap-4 p-4"
        contentContainerStyle={{ paddingBottom: TAB_BAR_CONTENT_INSET }}
        showsVerticalScrollIndicator={false}
      >
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center gap-2">
            <Pressable onPress={() => router.back()} hitSlop={8} className="rounded-full p-1 active:bg-accent">
              <Icon as={ArrowLeft} size={22} className="text-foreground" />
            </Pressable>
            <Text className="text-lg font-bold text-foreground">{t('detailTitle')}</Text>
          </View>
          <View className="flex-row gap-1">
            <Pressable onPress={() => setFormOpen(true)} hitSlop={8} className="rounded-full p-2 active:bg-accent">
              <Icon as={Pencil} size={18} className="text-muted-foreground" />
            </Pressable>
            <Pressable onPress={confirmDelete} hitSlop={8} className="rounded-full p-2 active:bg-accent">
              <Icon as={Trash2} size={18} className="text-destructive" />
            </Pressable>
          </View>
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
      </ScrollView>

      {farmId && taxonomy ? (
        <AnimalFormSheet
          open={formOpen}
          onOpenChange={setFormOpen}
          taxonomy={taxonomy}
          farmId={farmId}
          animal={animal}
        />
      ) : null}
    </View>
  );
}
