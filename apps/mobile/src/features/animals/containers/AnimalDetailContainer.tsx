import { useIsFocused, useLocalSearchParams, useRouter } from 'expo-router';
import { Badge, Button, Frame, PencilIcon, Skeleton, TrashIcon } from 'panelui-native';
import { useTranslation } from 'react-i18next';
import { RefreshControl, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useCSSVariable } from 'uniwind';
import { useConfirm } from '@/components/ConfirmDialog';
import { Page } from '@/components/Page';
import { ErrorView } from '@/components/StateViews';
import { AnimalInfoCard } from '../components/AnimalInfoCard';
import { DeviceInfoCard } from '../components/DeviceInfoCard';
import { TelemetryGrid } from '../components/TelemetryGrid';
import { TelemetryHistoryChart } from '../components/TelemetryHistoryChart';
import { useAnimalTaxonomy } from '../hooks/useAnimalTaxonomy';
import { useAnimalDetail, useDeleteAnimal } from '../hooks/useAnimals';
import { findBreedLabel } from '../types/animalTaxonomyTypes';
import { ANIMAL_STATUS_BADGE } from '../utils/status';

/** İçerik olmayan bölüm — başlıklı `Frame` + tek satır sönük açıklama. */
function EmptySection({ title, message }: { title: string; message: string }) {
  return (
    <Frame>
      <Frame.Header>
        <Frame.Title>{title}</Frame.Title>
      </Frame.Header>
      <Frame.Panel>
        <Frame.Row>
          <Frame.Content>
            <Frame.Description>{message}</Frame.Description>
          </Frame.Content>
        </Frame.Row>
      </Frame.Panel>
    </Frame>
  );
}

function DetailSkeleton() {
  const { t } = useTranslation('common');
  return (
    <View className="gap-4">
      <Skeleton className="h-40 w-full rounded-xl" label={t('status.loading')} />
      <Skeleton className="h-48 w-full rounded-xl" />
    </View>
  );
}

export function AnimalDetailContainer() {
  const { t } = useTranslation('animals');
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const muted = useCSSVariable('--color-muted-foreground') as string | undefined;
  // Sekmeler monte kaldığı için polling yalnızca bu ekran görünürken çalıştırılır.
  const isFocused = useIsFocused();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, isPending, isError, refetch, isRefetching } = useAnimalDetail(id, { polling: isFocused });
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
      <Page
        back
        title={animal ? animal.name || animal.earTag : t('detailTitle')}
        description={animal ? [animal.name ? animal.earTag : null, breed].filter(Boolean).join(' · ') : undefined}
        meta={
          animal ? (
            <Badge className="self-start" variant={ANIMAL_STATUS_BADGE[animal.status] ?? 'secondary'}>
              {t(`status.${animal.status}`)}
            </Badge>
          ) : null
        }
        actions={
          animal ? (
            <Button
              size="icon"
              variant="ghost"
              onPress={() => router.push(`/animals/edit/${id}`)}
              accessibilityLabel={t('common:actions.edit')}
            >
              <PencilIcon size={20} />
            </Button>
          ) : undefined
        }
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: insets.bottom + 32, gap: 16 }}
          refreshControl={
            <RefreshControl refreshing={isRefetching} onRefresh={() => void refetch()} tintColor={muted} />
          }
        >
          {!data ? (
            isPending ? (
              <DetailSkeleton />
            ) : isError ? (
              <ErrorView onRetry={() => void refetch()} retrying={isRefetching} />
            ) : null
          ) : (
            <>
              {data.telemetry ? (
                <TelemetryGrid data={data.telemetry} />
              ) : (
                <EmptySection title={t('telemetry.title')} message={t('noTelemetry')} />
              )}

              <AnimalInfoCard animal={data.animal} taxonomy={taxonomy} />

              {data.device ? (
                <DeviceInfoCard device={data.device} />
              ) : (
                <EmptySection title={t('devices:deviceInfo')} message={t('devices:unassigned')} />
              )}

              {id ? <TelemetryHistoryChart animalId={id} /> : null}

              {/* Geri alınamaz eylem başlıkta değil, sayfanın sonunda. */}
              <Button
                variant="destructive"
                fullWidth
                onPress={confirmDelete}
                loading={deleteAnimal.isPending}
                startContent={<TrashIcon size={16} />}
              >
                {t('deleteTitle')}
              </Button>
            </>
          )}
        </ScrollView>
      </Page>
      {dialog}
    </>
  );
}
