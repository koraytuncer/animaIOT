import { useRouter } from 'expo-router';
import { Pencil, PawPrint, Plus, Trash2 } from 'lucide-react-native';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, FlatList, Pressable, View } from 'react-native';
import { Button, Icon } from '@/components/ui';
import { Screen } from '@/components/common/Screen';
import { ScreenHeader } from '@/components/common/ScreenHeader';
import { EmptyState, ListRowCard, ListSkeleton, StatusBadge } from '@/components/widgets';
import { TAB_BAR_CONTENT_INSET } from '@/lib/styles';
import { AnimalFormSheet } from '@/features/animals/components/AnimalFormSheet';
import { useAnimalTaxonomy } from '@/features/animals/hooks/useAnimalTaxonomy';
import { useAnimals, useDeleteAnimal } from '@/features/animals/hooks/useAnimals';
import type { Animal } from '@/features/animals/types/animalTypes';
import { useFarms } from '@/features/farms/hooks/useFarms';
import { useFarmStore } from '@/store/farmStore';

const STATUS_TONE = {
  active: 'success',
  sick: 'warning',
  dead: 'destructive',
  sold: 'muted',
} as const;

export default function AnimalsScreen() {
  const { t } = useTranslation('animals');
  const router = useRouter();
  const { data: farms } = useFarms();
  const activeFarmId = useFarmStore((s) => s.activeFarmId);
  const farmId = activeFarmId ?? farms?.[0]?._id;
  const { data: taxonomy } = useAnimalTaxonomy();
  const { data: animals = [], isLoading } = useAnimals(farmId, { enabled: !!farmId });
  const deleteAnimal = useDeleteAnimal();
  const [formOpen, setFormOpen] = useState(false);
  const [editAnimal, setEditAnimal] = useState<Animal | null>(null);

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

  if (isLoading || !taxonomy) return <ListSkeleton />;

  return (
    <Screen>
      <ScreenHeader
        title={t('title')}
        subtitle={t('description')}
        right={
          farmId ? (
            <Button
              size="sm"
              onPress={() => {
                setEditAnimal(null);
                setFormOpen(true);
              }}
            >
              <Icon as={Plus} size={16} className="text-primary-foreground" />
              {t('new')}
            </Button>
          ) : undefined
        }
      />

      <FlatList
        data={animals}
        keyExtractor={(item) => item._id}
        contentContainerClassName="gap-3 px-4"
        contentContainerStyle={{ paddingBottom: TAB_BAR_CONTENT_INSET, flexGrow: 1 }}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <EmptyState
            icon={PawPrint}
            title={t('empty')}
            description={t('emptyDescription')}
            actionLabel={farmId ? t('new') : undefined}
            onAction={
              farmId
                ? () => {
                    setEditAnimal(null);
                    setFormOpen(true);
                  }
                : undefined
            }
          />
        }
        renderItem={({ item }) => (
          <View>
            <ListRowCard
              title={item.name || item.earTag}
              subtitle={`${item.earTag} · ${item.breed}`}
              icon={PawPrint}
              iconTintClassName="bg-success/10"
              showChevron
              onPress={() => router.push(`/animals/${item._id}`)}
              trailing={
                <StatusBadge
                  label={t(`status.${item.status}`)}
                  tone={STATUS_TONE[item.status as keyof typeof STATUS_TONE] ?? 'muted'}
                />
              }
            />
            <View className="-mt-2 flex-row justify-end gap-1 px-2 pb-1">
              <Pressable
                onPress={() => {
                  setEditAnimal(item);
                  setFormOpen(true);
                }}
                hitSlop={8}
                className="rounded-full p-2 active:bg-accent"
              >
                <Icon as={Pencil} size={16} className="text-muted-foreground" />
              </Pressable>
              <Pressable
                onPress={() => confirmDelete(item)}
                hitSlop={8}
                className="rounded-full p-2 active:bg-accent"
              >
                <Icon as={Trash2} size={16} className="text-destructive" />
              </Pressable>
            </View>
          </View>
        )}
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
