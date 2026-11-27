import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { FlatList, RefreshControl } from 'react-native';
import { EmptyView, ErrorView, ListSkeleton } from '@/components/StateViews';
import { useActiveFarmId } from '@/features/farms/hooks/useActiveFarmId';
import { GroupedItem, HeaderButton, Row, ScreenHeader, StatusText, useColors, useScreenScroll } from '@/ui';
import { useAnimalTaxonomy } from '../hooks/useAnimalTaxonomy';
import { useAnimals } from '../hooks/useAnimals';
import { findBreedLabel } from '../types/animalTaxonomyTypes';
import { ANIMAL_STATUS_TONE } from '../utils/status';

/**
 * Hayvan listesi — satıra dokununca detay açılır; düzenleme/silme detay sayfasındadır,
 * ekleme/düzenleme alttan açılan form sayfasıdır (`/animals/new`, `/animals/edit/[id]`).
 */
export function AnimalsContainer() {
  const { t } = useTranslation('animals');
  const router = useRouter();
  const colors = useColors();
  const scroll = useScreenScroll(0);
  const farmId = useActiveFarmId();
  const { data: animals, isPending, isError, refetch, isRefetching } = useAnimals(farmId, { enabled: !!farmId });
  const { data: taxonomy } = useAnimalTaxonomy();

  const canCreate = !!farmId;
  const loading = isPending && !!farmId;
  const showError = isError && !animals;
  const openCreate = () => router.push('/animals/new');
  const rows = loading || showError ? [] : (animals ?? []);

  return (
    <>
      <ScreenHeader
        large
        title={t('title')}
        right={canCreate ? <HeaderButton label={t('common:actions.add')} onPress={openCreate} /> : undefined}
      />
      <FlatList
        {...scroll}
        data={rows}
        keyExtractor={(item) => item._id}
        refreshControl={
          <RefreshControl refreshing={isRefetching} onRefresh={() => void refetch()} tintColor={colors.muted} />
        }
        ListEmptyComponent={
          loading ? (
            <ListSkeleton />
          ) : showError ? (
            <ErrorView onRetry={() => void refetch()} retrying={isRefetching} />
          ) : (
            <EmptyView
              title={t('empty')}
              description={t('emptyDescription')}
              actionLabel={canCreate ? t('new') : undefined}
              onAction={canCreate ? openCreate : undefined}
            />
          )
        }
        renderItem={({ item, index }) => (
          <GroupedItem index={index} count={rows.length}>
            <Row
              // İsimsiz hayvanda küpe no başlığa çıkar; alt satırda tekrar edilmez.
              title={item.name || item.earTag}
              subtitle={[item.name ? item.earTag : null, findBreedLabel(taxonomy, item.animalType, item.breed)]
                .filter(Boolean)
                .join(' · ')}
              // Olağan durum (aktif) gürültü yapmasın diye yalnız istisnalar gösterilir.
              trailing={
                item.status !== 'active' ? (
                  <StatusText tone={ANIMAL_STATUS_TONE[item.status] ?? 'muted'}>{t(`status.${item.status}`)}</StatusText>
                ) : undefined
              }
              chevron
              onPress={() => router.push(`/animals/${item._id}`)}
            />
          </GroupedItem>
        )}
      />
    </>
  );
}
