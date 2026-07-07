import type { Control, FieldPath, UseFormSetValue, UseFormWatch } from 'react-hook-form';
import { useEffect } from 'react';
import { Controller } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { FormMessage, Label } from '@/components/ui';
import { Select } from '@/components/ui/select';
import type { AnimalTaxonomy } from '../types/animalTaxonomyTypes';
import { getBreedsFromTaxonomy } from '../types/animalTaxonomyTypes';

export type AnimalTaxonomyFormValues = {
  animalType: string;
  gender: string;
  breed: string;
};

interface AnimalTaxonomyFieldsProps<T extends AnimalTaxonomyFormValues> {
  taxonomy: AnimalTaxonomy;
  control: Control<T>;
  watch: UseFormWatch<T>;
  setValue: UseFormSetValue<T>;
}

export function AnimalTaxonomyFields<T extends AnimalTaxonomyFormValues>({
  taxonomy,
  control,
  watch,
  setValue,
}: AnimalTaxonomyFieldsProps<T>) {
  const { t } = useTranslation('animals');
  const animalType = watch('animalType' as FieldPath<T>) as string | undefined;
  const breed = watch('breed' as FieldPath<T>) as string | undefined;
  const breeds = getBreedsFromTaxonomy(taxonomy, animalType);

  useEffect(() => {
    if (breed && breeds.length > 0 && !breeds.some((b) => b.code === breed)) {
      setValue('breed' as FieldPath<T>, '' as never);
    }
  }, [animalType, breed, breeds, setValue]);

  const typeOptions = taxonomy.types.map((type) => ({
    code: type.code,
    label: t(`type.${type.code}`, type.label),
  }));

  const genderOptions = taxonomy.genders.map((g) => ({
    code: g.code,
    label: t(`genderLabel.${g.code}`, g.label),
  }));

  const breedOptions = breeds.map((b) => ({ code: b.code, label: b.label }));

  return (
    <>
      <View className="flex-row gap-3">
        <View className="flex-1">
          <Label>{t('animalType')}</Label>
          <Controller
            control={control}
            name={'animalType' as FieldPath<T>}
            render={({ field: { onChange, value }, fieldState: { error } }) => (
              <>
                <Select
                  value={value as string}
                  onValueChange={(v) => {
                    onChange(v);
                    setValue('breed' as FieldPath<T>, '' as never);
                  }}
                  options={typeOptions}
                  placeholder={t('animalTypePlaceholder')}
                />
                <FormMessage>{error?.message}</FormMessage>
              </>
            )}
          />
        </View>
        <View className="flex-1">
          <Label>{t('gender')}</Label>
          <Controller
            control={control}
            name={'gender' as FieldPath<T>}
            render={({ field: { onChange, value }, fieldState: { error } }) => (
              <>
                <Select
                  value={value as string}
                  onValueChange={onChange}
                  options={genderOptions}
                  placeholder={t('genderPlaceholder')}
                />
                <FormMessage>{error?.message}</FormMessage>
              </>
            )}
          />
        </View>
      </View>

      <View>
        <Label>{t('breed')}</Label>
        <Controller
          control={control}
          name={'breed' as FieldPath<T>}
          render={({ field: { onChange, value }, fieldState: { error } }) => (
            <>
              <Select
                value={value as string}
                onValueChange={onChange}
                options={breedOptions}
                placeholder={t('breedPlaceholder')}
                searchPlaceholder={t('breedSearch')}
                emptyMessage={t('breedEmpty')}
                disabled={breeds.length === 0}
              />
              <FormMessage>{error?.message}</FormMessage>
            </>
          )}
        />
      </View>
    </>
  );
}
