import { Field, Select } from 'panelui-native';
import { useEffect } from 'react';
import type { Control, FieldPath, UseFormSetValue, UseFormWatch } from 'react-hook-form';
import { Controller } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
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

/** Tür / cinsiyet / ırk — PanelUI `Field` + `Select` (ırk listesi aranabilir; türe göre süzülür). */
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

  return (
    <>
      <View className="flex-row gap-3">
        <Controller
          control={control}
          name={'animalType' as FieldPath<T>}
          render={({ field: { onChange, value }, fieldState: { error } }) => (
            <Field className="flex-1" invalid={!!error}>
              <Field.Label>{t('animalType')}</Field.Label>
              <Select
                value={(value as string) || undefined}
                onValueChange={(v) => {
                  onChange(v);
                  setValue('breed' as FieldPath<T>, '' as never);
                }}
                placeholder={t('animalTypePlaceholder')}
                title={t('animalType')}
                accessibilityLabel={t('animalType')}
              >
                {/* Tür etiketi istemci çevirisinden; yoksa taksonomi etiketi. */}
                {taxonomy.types.map((type) => (
                  <Select.Item key={type.code} value={type.code} label={t(`type.${type.code}`, type.label)} />
                ))}
              </Select>
              {error?.message ? <Field.Error>{error.message}</Field.Error> : null}
            </Field>
          )}
        />
        <Controller
          control={control}
          name={'gender' as FieldPath<T>}
          render={({ field: { onChange, value }, fieldState: { error } }) => (
            <Field className="flex-1" invalid={!!error}>
              <Field.Label>{t('gender')}</Field.Label>
              <Select
                value={(value as string) || undefined}
                onValueChange={onChange}
                placeholder={t('genderPlaceholder')}
                title={t('gender')}
                accessibilityLabel={t('gender')}
              >
                {taxonomy.genders.map((g) => (
                  <Select.Item key={g.code} value={g.code} label={t(`genderLabel.${g.code}`, g.label)} />
                ))}
              </Select>
              {error?.message ? <Field.Error>{error.message}</Field.Error> : null}
            </Field>
          )}
        />
      </View>

      <Controller
        control={control}
        name={'breed' as FieldPath<T>}
        render={({ field: { onChange, value }, fieldState: { error } }) => (
          <Field invalid={!!error}>
            <Field.Label>{t('breed')}</Field.Label>
            <Select
              value={(value as string) || undefined}
              onValueChange={onChange}
              placeholder={t('breedPlaceholder')}
              title={t('breed')}
              accessibilityLabel={t('breed')}
              searchable
              searchPlaceholder={t('breedSearch')}
              emptyMessage={t('breedEmpty')}
              disabled={breeds.length === 0}
              sheetProps={{ size: 'full' }}
            >
              {breeds.map((b) => (
                <Select.Item key={b.code} value={b.code} label={b.label} />
              ))}
            </Select>
            {error?.message ? <Field.Error>{error.message}</Field.Error> : null}
          </Field>
        )}
      />
    </>
  );
}
