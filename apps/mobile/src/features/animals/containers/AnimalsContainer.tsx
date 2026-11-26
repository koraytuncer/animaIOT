import { useRouter } from 'expo-router';
import { Badge, Button, ChevronRightIcon, Item, PlusIcon } from 'panelui-native';
import { useTranslation } from 'react-i18next';
import { FlatList, RefreshControl } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useCSSVariable } from 'uniwind';
import { Page } from '@/components/Page';
import { EmptyView, ErrorView, ListSkeleton } from '@/components/StateViews';
import { useActiveFarmId } from '@/features/farms/hooks/useActiveFarmId';
import { AnimalIcon } from '@/lib/icons';
import { useAnimalTaxonomy } from '../hooks/useAnimalTaxonomy';
import { useAnimals } from '../hooks/useAnimals';
import { findBreedLabel } from '../types/animalTaxonomyTypes';
import { ANIMAL_STATUS_BADGE } from '../utils/status';

/**
 * Hayvan listesi — satıra dokununca detay açılır; düzenleme/silme detay sayfasındadır,
 * ekleme/düzenleme tam ekran form sayfasıdır (`/animals/new`, `/animals/edit/[id]`).
 */
export function AnimalsContainer() {
  const { t } = useTranslation('animals');
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const muted = useCSSVariable('--color-muted-foreground') as string | undefined;
  const farmId = useActiveFarmId();
  const { data: animals, isPending, isError, refetch, isRefetching } = useAnimals(farmId, { enabled: !!farmId });
  const { data: taxonomy } = useAnimalTaxonomy();

  const canCreate = !!farmId;
  const loading = isPending && !!farmId;
  const showError = isError && !animals;
  const openCreate = () => router.push('/animals/new');

  return (
    <Page
      title={t('title')}
      description={animals?.length ? t('description') : undefined}
      actions={
        canCreate ? (
          <Button size="icon" variant="ghost" onPress={openCreate} accessibilityLabel={t('new')}>
            <PlusIcon size={22} />
          </Button>
        ) : undefined
      }
    >
      <FlatList
        data={loading || showError ? [] : (animals ?? [])}
        keyExtractor={(item) => item._id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ flexGrow: 1, gap: 8, paddingHorizontal: 16, paddingBottom: insets.bottom + 32 }}
        refreshControl={
          <RefreshControl refreshing={isRefetching} onRefresh={() => void refetch()} tintColor={muted} />
        }
        ListEmptyComponent={
          loading ? (
            <ListSkeleton />
          ) : showError ? (
            <ErrorView onRetry={() => void refetch()} retrying={isRefetching} />
          ) : (
            <EmptyView
              icon={<AnimalIcon tone="muted-foreground" />}
              title={t('empty')}
              description={t('emptyDescription')}
              actionLabel={canCreate ? t('new') : undefined}
              onAction={canCreate ? openCreate : undefined}
            />
          )
        }
        renderItem={({ item }) => (
          <Item variant="outline" onPress={() => router.push(`/animals/${item._id}`)}>
            <Item.Media variant="icon">
              <AnimalIcon />
            </Item.Media>
            <Item.Content>
              {/* İsimsiz hayvanda küpe no başlığa çıkar; alt satırda tekrar edilmez. */}
              <Item.Title numberOfLines={1}>{item.name || item.earTag}</Item.Title>
              <Item.Description numberOfLines={1}>
                {[item.name ? item.earTag : null, findBreedLabel(taxonomy, item.animalType, item.breed)]
                  .filter(Boolean)
                  .join(' · ')}
              </Item.Description>
            </Item.Content>
            <Item.Actions>
              {/* Olağan durum (aktif) gürültü yapmasın diye yalnız istisnalar gösterilir. */}
              {item.status !== 'active' ? (
                <Badge variant={ANIMAL_STATUS_BADGE[item.status] ?? 'secondary'}>{t(`status.${item.status}`)}</Badge>
              ) : null}
              <ChevronRightIcon size={18} color={muted} />
            </Item.Actions>
          </Item>
        )}
      />
    </Page>
  );
}
