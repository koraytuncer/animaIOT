import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, DatePicker, FormMessage, Input, Label } from '@/components/ui';
import { Select } from '@/components/ui/select';
import { Screen } from '@/components/common/Screen';
import { ScreenHeader } from '@/components/common/ScreenHeader';
import { ANIMAL_STATUS_VALUES } from '@repo/types';
import { useAnimalTaxonomy } from '../hooks/useAnimalTaxonomy';
import { useAnimalDetail, useCreateAnimal, useUpdateAnimal } from '../hooks/useAnimals';
import {
  animalCreateSchema,
  animalUpdateSchema,
  type AnimalCreateValues,
  type AnimalUpdateValues,
} from '../schemas/animalSchema';
import { AnimalTaxonomyFields } from '../components/AnimalTaxonomyFields';
import { EarTagInput } from '../components/EarTagInput';
import { useFarms } from '@/features/farms/hooks/useFarms';
import { useFarmStore } from '@/store/farmStore';

const EMPTY_VALUES: AnimalCreateValues = {
  earTag: '',
  name: '',
  gender: '',
  animalType: '',
  breed: '',
  birthDate: '',
  status: 'active',
};

/**
 * Hayvan ekle/düzenle — tam ekran form sayfası (eski AnimalFormSheet'in sayfa hali).
 * `animalId` verilirse düzenleme, verilmezse yeni kayıt.
 */
export function AnimalFormContainer({ animalId }: { animalId?: string }) {
  const { t } = useTranslation('animals');
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const isEdit = Boolean(animalId);

  const { data: taxonomy } = useAnimalTaxonomy();
  const { data: farms } = useFarms();
  const activeFarmId = useFarmStore((s) => s.activeFarmId);
  const farmId = activeFarmId ?? farms?.[0]?._id;
  const { data: detail } = useAnimalDetail(animalId);
  const animal = detail?.animal;

  const createAnimal = useCreateAnimal();
  const updateAnimal = useUpdateAnimal();
  const isSaving = createAnimal.isPending || updateAnimal.isPending;

  const schema = isEdit ? animalUpdateSchema : animalCreateSchema;

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<AnimalCreateValues>({
    resolver: zodResolver(schema),
    defaultValues: EMPTY_VALUES,
  });

  useEffect(() => {
    if (animal) {
      reset({
        earTag: animal.earTag,
        name: animal.name ?? '',
        gender: animal.gender,
        animalType: animal.animalType,
        breed: animal.breed,
        birthDate: animal.birthDate?.slice(0, 10) ?? '',
        status: animal.status,
      });
    }
  }, [animal, reset]);

  function onSubmit(values: AnimalCreateValues) {
    // Boş tarih '' göndermek backend ISO 8601 doğrulamasını patlatır — undefined'a çevir.
    const cleaned = { ...values, birthDate: values.birthDate || undefined };
    if (isEdit && animal) {
      updateAnimal.mutate(
        { id: animal._id, input: cleaned as AnimalUpdateValues },
        { onSuccess: () => router.back() },
      );
    } else if (farmId) {
      createAnimal.mutate({ ...cleaned, farmId }, { onSuccess: () => router.back() });
    }
  }

  const statusOptions = ANIMAL_STATUS_VALUES.map((s) => ({ code: s, label: t(`status.${s}`) }));

  return (
    <Screen>
      <ScreenHeader
        title={isEdit ? t('editTitle') : t('newTitle')}
        onBack={() => router.back()}
      />
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerClassName="gap-4 px-4 pb-8"
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View>
            <Label>{t('earTag')}</Label>
            <Controller
              control={control}
              name="earTag"
              render={({ field: { onChange, onBlur, value } }) => (
                <EarTagInput value={value} onChange={onChange} onBlur={onBlur} excludeId={animal?._id} />
              )}
            />
            <FormMessage>{errors.earTag?.message}</FormMessage>
          </View>

          <View>
            <Label>{t('name')}</Label>
            <Controller
              control={control}
              name="name"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input value={value} onChangeText={onChange} onBlur={onBlur} placeholder={t('namePlaceholder')} />
              )}
            />
          </View>

          {taxonomy ? (
            <AnimalTaxonomyFields taxonomy={taxonomy} control={control} watch={watch} setValue={setValue} />
          ) : null}

          <View className="flex-row gap-3">
            <View className="flex-1">
              <Label>{t('birthDate')}</Label>
              <Controller
                control={control}
                name="birthDate"
                render={({ field: { onChange, value } }) => (
                  <DatePicker value={value} onChange={onChange} placeholder={t('birthDatePlaceholder')} />
                )}
              />
            </View>
            <View className="flex-1">
              <Label>{t('statusLabel')}</Label>
              <Controller
                control={control}
                name="status"
                render={({ field: { onChange, value } }) => (
                  <Select
                    value={value}
                    onValueChange={onChange}
                    options={statusOptions}
                    placeholder={t('statusPlaceholder')}
                  />
                )}
              />
            </View>
          </View>

        </ScrollView>

        {/* Sabit alt aksiyon çubuğu — butonlar içerikle kaymaz, her zaman ekranın altında. */}
        <View
          className="flex-row gap-3 border-t border-border bg-background px-4 pt-3"
          style={{ paddingBottom: insets.bottom + 12 }}
        >
          <Button variant="outline" className="flex-1" onPress={() => router.back()}>
            {t('common:actions.cancel')}
          </Button>
          <Button onPress={handleSubmit(onSubmit)} loading={isSaving} className="flex-1">
            {isEdit ? t('common:actions.update') : t('common:actions.save')}
          </Button>
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}
