import { useRouter } from 'expo-router';
import { Pencil, PawPrint, Plus, Trash2 } from 'lucide-react-native';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, FlatList, RefreshControl } from 'react-native';
import { Button, Icon } from '@/components/ui';
import { Screen } from '@/components/common/Screen';
import { ScreenHeader } from '@/components/common/ScreenHeader';
import {
  ActionSheet,
  EmptyState,
  ErrorState,
  ListRow,
  ListSeparator,
  ListSkeleton,
  RowMoreButton,
  StatusBadge,
  rowPosition,
  type ActionSheetItem,
} from '@/components/widgets';
import { useThemeColors } from '@/lib/colors';
import { useActiveFarmId } from '@/features/farms/hooks/useActiveFarmId';
import { AnimalFormSheet } from '../components/AnimalFormSheet';
import { useAnimalTaxonomy } from '../hooks/useAnimalTaxonomy';
import { useAnimals, useDeleteAnimal } from '../hooks/useAnimals';
import type { Animal } from '../types/animalTypes';

const STATUS_TONE = {
  active: 'success',
  sick: 'warning',
  dead: 'destructive',
  sold: 'muted',
} as const;

export function AnimalsContainer() {
  const { t } = useTranslation('animals');
  const router = useRouter();
  const colors = useThemeColors();
  const farmId = useActiveFarmId();
  const taxonomyQuery = useAnimalTaxonomy();
  const taxonomy = taxonomyQuery.data;
  const {
    data: animals,
    isPending,
    isError,
    refetch,
    isRefetching,
  } = useAnimals(farmId, { enabled: !!farmId });
  const deleteAnimal = useDeleteAnimal();
  const [formOpen, setFormOpen] = useState(false);
  const [editAnimal, setEditAnimal] = useState<Animal | null>(null);
  const [menuAnimal, setMenuAnimal] = useState<Animal | null>(null);

  function confirmDelete(animal: Animal) {
    Alert.alert(t('deleteTitle'), t('deleteDescription'), [
      { text: t('common:actions.cancel'), style: 'cancel' },
      {
        text: t('common:actions.delete'),
        style: 'destructive',
        onPress: () => deleteAnimal.mutate(animal._id),
      },
    ]);
  }

  function openCreate() {
    setEditAnimal(null);
    setFormOpen(true);
  }

  if (isPending && !!farmId) return <ListSkeleton />;

  const list = animals ?? [];
  // Form sınıflandırma (tür/ırk) verisine bağlı; o yüklenemediyse ekleme/düzenleme kapalı kalır.
  const canEdit = !!farmId && !!taxonomy;
  const failed = (isError && !animals) || (taxonomyQuery.isError && !taxonomy);

  const menuActions: ActionSheetItem[] = menuAnimal
    ? [
        {
          key: 'edit',
          label: t('common:actions.edit'),
          icon: Pencil,
          disabled: !canEdit,
          onPress: () => {
            setEditAnimal(menuAnimal);
            setFormOpen(true);
          },
        },
        {
          key: 'delete',
          label: t('common:actions.delete'),
          icon: Trash2,
          destructive: true,
          onPress: () => confirmDelete(menuAnimal),
        },
      ]
    : [];

  return (
    <Screen>
      <ScreenHeader
        title={t('title')}
        subtitle={t('description')}
        right={
          canEdit ? (
            <Button size="sm" onPress={openCreate}>
              <Icon as={Plus} size={16} className="text-primary-foreground" />
              {t('new')}
            </Button>
          ) : undefined
        }
      />

      {failed ? (
        <ErrorState
          onRetry={() => {
            void refetch();
            void taxonomyQuery.refetch();
          }}
          retrying={isRefetching || taxonomyQuery.isRefetching}
        />
      ) : (
        <FlatList
          data={list}
          keyExtractor={(item) => item._id}
          contentContainerClassName="flex-grow px-4 pb-6"
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={() => void refetch()}
              tintColor={colors.mutedForeground}
            />
          }
          ItemSeparatorComponent={ListSeparator}
          ListEmptyComponent={
            <EmptyState
              icon={PawPrint}
              title={t('empty')}
              description={t('emptyDescription')}
              actionLabel={canEdit ? t('new') : undefined}
              onAction={canEdit ? openCreate : undefined}
            />
          }
          renderItem={({ item, index }) => (
            <ListRow
              position={rowPosition(index, list.length)}
              title={item.name || item.earTag}
              subtitle={`${item.earTag} · ${item.breed}`}
              icon={PawPrint}
              onPress={() => router.push(`/animals/${item._id}`)}
              trailing={
                <>
                  <StatusBadge
                    label={t(`status.${item.status}`)}
                    tone={STATUS_TONE[item.status as keyof typeof STATUS_TONE] ?? 'muted'}
                  />
                  <RowMoreButton
                    label={`${item.name || item.earTag}: ${t('common:actions.more')}`}
                    onPress={() => setMenuAnimal(item)}
                  />
                </>
              }
            />
          )}
        />
      )}

      <ActionSheet
        open={menuAnimal !== null}
        onOpenChange={(open) => !open && setMenuAnimal(null)}
        title={menuAnimal ? menuAnimal.name || menuAnimal.earTag : undefined}
        actions={menuActions}
      />

      {farmId && taxonomy ? (
        <AnimalFormSheet
          open={formOpen}
          onOpenChange={(open) => {
            setFormOpen(open);
            if (!open) setEditAnimal(null);
          }}
          taxonomy={taxonomy}
          farmId={farmId}
          animal={editAnimal}
        />
      ) : null}
    </Screen>
  );
}
