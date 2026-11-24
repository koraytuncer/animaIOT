import { useIsFocused, useLocalSearchParams, useRouter } from 'expo-router';
import { Cpu, Pencil, Trash2 } from 'lucide-react-native';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, RefreshControl, ScrollView, View } from 'react-native';
import { Icon, Skeleton, Text } from '@/components/ui';
import { Screen } from '@/components/common/Screen';
import { HeaderIconButton, ScreenHeader } from '@/components/common/ScreenHeader';
import { ErrorState } from '@/components/widgets';
import { useThemeColors } from '@/lib/colors';
import { useActiveFarmId } from '@/features/farms/hooks/useActiveFarmId';
import { AnimalFormSheet } from '../components/AnimalFormSheet';
import { AnimalInfoCard } from '../components/AnimalInfoCard';
import { DeviceInfoCard } from '../components/DeviceInfoCard';
import { TelemetryGrid } from '../components/TelemetryGrid';
import { TelemetryHistoryChart } from '../components/TelemetryHistoryChart';
import { useAnimalTaxonomy } from '../hooks/useAnimalTaxonomy';
import { useAnimalDetail, useDeleteAnimal } from '../hooks/useAnimals';

function DetailSkeleton() {
  return (
    <View className="gap-4 px-4">
      <Skeleton className="h-14 w-2/3 rounded-lg bg-secondary" />
      <Skeleton className="h-44 w-full rounded-lg bg-secondary" />
      <View className="flex-row flex-wrap gap-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-28 min-w-[46%] flex-1 rounded-lg bg-secondary" />
        ))}
      </View>
    </View>
  );
}

/** İçerik yokken gösterilen düz bilgi yüzeyi (cihaz atanmamış / telemetri yok). */
function EmptySurface({ icon, message }: { icon?: React.ComponentProps<typeof Icon>['as']; message: string }) {
  return (
    <View className="items-center gap-2 rounded-lg bg-secondary px-4 py-8">
      {icon ? <Icon as={icon} size={28} className="text-muted-foreground" /> : null}
      <Text className="text-center text-sm text-muted-foreground">{message}</Text>
    </View>
  );
}

export function AnimalDetailContainer() {
  const { t } = useTranslation('animals');
  const router = useRouter();
  const colors = useThemeColors();
  // Sekmeler monte kaldığı için polling yalnızca bu ekran görünürken çalıştırılır.
  const isFocused = useIsFocused();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, isPending, isError, refetch, isRefetching } = useAnimalDetail(id, { polling: isFocused });
  const { data: taxonomy } = useAnimalTaxonomy();
  const farmId = useActiveFarmId();
  const deleteAnimal = useDeleteAnimal();
  const [formOpen, setFormOpen] = useState(false);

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

  if (!data) {
    return (
      <Screen>
        <ScreenHeader title={t('detailTitle')} onBack={() => router.back()} />
        {isPending ? <DetailSkeleton /> : null}
        {isError ? <ErrorState onRetry={() => void refetch()} retrying={isRefetching} /> : null}
      </Screen>
    );
  }

  const { animal, telemetry, device } = data;

  return (
    <Screen>
      <ScreenHeader
        title={t('detailTitle')}
        onBack={() => router.back()}
        right={
          <View className="flex-row gap-2">
            <HeaderIconButton icon={Pencil} label={t('common:actions.edit')} onPress={() => setFormOpen(true)} />
            <HeaderIconButton icon={Trash2} label={t('common:actions.delete')} onPress={confirmDelete} destructive />
          </View>
        }
      />

      <ScrollView
        contentContainerClassName="gap-6 px-4 pb-6"
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={() => void refetch()}
            tintColor={colors.mutedForeground}
          />
        }
      >
        <AnimalInfoCard animal={animal} taxonomy={taxonomy} />

        {device ? <DeviceInfoCard device={device} /> : <EmptySurface icon={Cpu} message={t('devices:unassigned')} />}

        {telemetry ? <TelemetryGrid data={telemetry} /> : <EmptySurface message={t('noTelemetry')} />}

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
    </Screen>
  );
}
