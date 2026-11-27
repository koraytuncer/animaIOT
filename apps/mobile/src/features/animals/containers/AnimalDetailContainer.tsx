import { useIsFocused, useLocalSearchParams, useRouter } from 'expo-router';
import { Skeleton } from 'panelui-native';
import { useTranslation } from 'react-i18next';
import { RefreshControl, ScrollView, Text, View } from 'react-native';
import { useConfirm } from '@/components/ConfirmDialog';
import { ErrorView } from '@/components/StateViews';
import { Row, ScreenHeader, Section, StatusText, useColors, useScreenScroll } from '@/ui';
import { AnimalInfoCard } from '../components/AnimalInfoCard';
import { DeviceInfoCard } from '../components/DeviceInfoCard';
import { TelemetryGrid } from '../components/TelemetryGrid';
import { TelemetryHistoryChart } from '../components/TelemetryHistoryChart';
import { useAnimalTaxonomy } from '../hooks/useAnimalTaxonomy';
import { useDeleteAnimal } from '../hooks/useAnimals';
import { useLiveAnimalDetail } from '../hooks/useLiveAnimalDetail';
import { findBreedLabel } from '../types/animalTaxonomyTypes';
import { ANIMAL_STATUS_TONE } from '../utils/status';

function DetailSkeleton() {
  const { t } = useTranslation('common');
  return (
    <View className="gap-6">
      <Skeleton className="h-16 w-2/3 rounded-xl" label={t('status.loading')} />
      <Skeleton className="h-56 w-full rounded-2xl" />
      <Skeleton className="h-48 w-full rounded-2xl" />
    </View>
  );
}

/**
 * Hayvan detayı — üstte kimlik (ad, küpe · ırk, durum), ardından son ölçümler, bilgiler, cihaz
 * ve grafik. Düzenle/sil başlıkta değil, sayfanın sonundaki işlem grubundadır.
 */
export function AnimalDetailContainer() {
  const { t } = useTranslation('animals');
  const router = useRouter();
  const colors = useColors();
  const scroll = useScreenScroll();
  // Sekmeler monte kaldığı için canlı akış (ve yedek polling) yalnızca bu ekran görünürken çalışır.
  const isFocused = useIsFocused();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, live, isPending, isError, refetch, isRefetching } = useLiveAnimalDetail(id, isFocused);
  const { data: taxonomy } = useAnimalTaxonomy();
  const deleteAnimal = useDeleteAnimal();
  const { confirm, dialog } = useConfirm();

  const animal = data?.animal;

  function confirmDelete() {
    if (!animal) return;
    confirm({
      title: t('deleteTitle'),
      description: t('deleteDescription'),
      confirmLabel: t('common:actions.delete'),
      destructive: true,
      onConfirm: () => deleteAnimal.mutate(animal._id, { onSuccess: () => router.back() }),
    });
  }

  const breed = animal ? findBreedLabel(taxonomy, animal.animalType, animal.breed) : '';

  return (
    <>
      <ScreenHeader title={t('detailTitle')} />
      <ScrollView
        {...scroll}
        refreshControl={
          <RefreshControl refreshing={isRefetching} onRefresh={() => void refetch()} tintColor={colors.muted} />
        }
      >
        {!data || !animal ? (
          isPending ? (
            <DetailSkeleton />
          ) : isError ? (
            <ErrorView onRetry={() => void refetch()} retrying={isRefetching} />
          ) : null
        ) : (
          <>
            <View className="gap-1.5 px-4">
              <Text accessibilityRole="header" className="text-3xl font-bold text-foreground">
                {animal.name || animal.earTag}
              </Text>
              <Text className="text-base text-muted-foreground">
                {[animal.name ? animal.earTag : null, breed].filter(Boolean).join(' · ')}
              </Text>
              <View className="pt-1">
                <StatusText tone={ANIMAL_STATUS_TONE[animal.status] ?? 'muted'}>
                  {t(`status.${animal.status}`)}
                </StatusText>
              </View>
            </View>

            {data.telemetry ? (
              <TelemetryGrid data={data.telemetry} live={live} />
            ) : (
              <Section title={t('telemetry.title')}>
                <Row title={t('noTelemetry')} />
              </Section>
            )}

            {id ? <TelemetryHistoryChart animalId={id} /> : null}

            <AnimalInfoCard animal={animal} taxonomy={taxonomy} />

            {data.device ? (
              <DeviceInfoCard device={data.device} />
            ) : (
              <Section title={t('devices:deviceInfo')}>
                <Row title={t('devices:unassigned')} />
              </Section>
            )}

            {/* İşlemler sayfanın sonunda; geri alınamaz olan en altta ve kırmızı. */}
            <Section>
              <Row
                title={t('common:actions.edit')}
                tone="primary"
                onPress={() => router.push(`/animals/edit/${animal._id}`)}
              />
              <Row
                title={t('deleteTitle')}
                tone="destructive"
                onPress={confirmDelete}
                disabled={deleteAnimal.isPending}
              />
            </Section>
          </>
        )}
      </ScrollView>
      {dialog}
    </>
  );
}
