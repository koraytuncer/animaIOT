import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Button, DatePicker, FormMessage, Input, Label } from '@/components/ui';
import { Select } from '@/components/ui/select';
import { AppBottomSheet } from '@/components/widgets';
import { useCreateAnimal, useUpdateAnimal } from '../hooks/useAnimals';
import { ANIMAL_STATUS_VALUES } from '@repo/types';
import {
  animalCreateSchema,
  animalUpdateSchema,
  type AnimalCreateValues,
  type AnimalUpdateValues,
} from '../schemas/animalSchema';
import type { Animal } from '../types/animalTypes';
import type { AnimalTaxonomy } from '../types/animalTaxonomyTypes';
import { AnimalTaxonomyFields } from './AnimalTaxonomyFields';
import { EarTagInput } from './EarTagInput';

const EMPTY_VALUES: AnimalCreateValues = {
  earTag: '',
  name: '',
  gender: '',
  animalType: '',
  breed: '',
  birthDate: '',
  status: 'active',
};

interface AnimalFormSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  taxonomy: AnimalTaxonomy;
  farmId: string;
  animal?: Animal | null;
}

export function AnimalFormSheet({ open, onOpenChange, taxonomy, farmId, animal }: AnimalFormSheetProps) {
  const { t } = useTranslation('animals');
  const isEdit = Boolean(animal);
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
    if (!open) return;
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
    } else {
      reset(EMPTY_VALUES);
    }
  }, [open, animal, reset]);

  function onSubmit(values: AnimalCreateValues) {
    // Boş tarih '' göndermek backend ISO 8601 doğrulamasını patlatır — undefined'a çevir.
    const cleaned = { ...values, birthDate: values.birthDate || undefined };
    if (isEdit && animal) {
      updateAnimal.mutate(
        { id: animal._id, input: cleaned as AnimalUpdateValues },
        { onSuccess: () => onOpenChange(false) },
      );
    } else {
      createAnimal.mutate({ ...cleaned, farmId }, { onSuccess: () => onOpenChange(false) });
    }
  }

  const statusOptions = ANIMAL_STATUS_VALUES.map((s) => ({
    code: s,
    label: t(`status.${s}`),
  }));

  return (
    <AppBottomSheet
      open={open}
      onOpenChange={onOpenChange}
      title={isEdit ? t('editTitle') : t('newTitle')}
      snapPoints={['92%']}
    >
      <View className="gap-4">
        <View>
          <Label>{t('earTag')}</Label>
          <Controller
            control={control}
            name="earTag"
            render={({ field: { onChange, onBlur, value } }) => (
              <EarTagInput
                value={value}
                onChange={onChange}
                onBlur={onBlur}
                excludeId={animal?._id}
              />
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

        <AnimalTaxonomyFields taxonomy={taxonomy} control={control} watch={watch} setValue={setValue} />

        <View className="flex-row gap-3">
          <View className="flex-1">
            <Label>{t('birthDate')}</Label>
            <Controller
              control={control}
              name="birthDate"
              render={({ field: { onChange, value } }) => (
                <DatePicker
                  value={value}
                  onChange={onChange}
                  placeholder={t('birthDatePlaceholder')}
                />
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

        <View className="flex-row gap-3 pt-2">
          <Button variant="outline" className="flex-1" onPress={() => onOpenChange(false)}>
            {t('common:actions.cancel')}
          </Button>
          <Button onPress={handleSubmit(onSubmit)} loading={isSaving} className="flex-1">
            {isEdit ? t('common:actions.update') : t('common:actions.save')}
          </Button>
        </View>
      </View>
    </AppBottomSheet>
  );
}
