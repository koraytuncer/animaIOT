import { Field, Select } from 'panelui-native';
import { useEffect } from 'react';
import type { Control, FieldPath, UseFormSetValue, UseFormWatch } from 'react-hook-form';
import { Controller } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { COUNTRIES } from '@/features/auth/constants/countries';
import { useCities } from '../hooks/useCities';
import { getDistrictsFromTaxonomy } from '../types/cityTaxonomyTypes';

export type FarmLocationFormValues = {
  countryCode?: string;
  cityId?: string;
  districtId?: string;
  [key: string]: string | undefined;
};

interface FarmLocationFieldsProps<T extends FarmLocationFormValues> {
  control: Control<T>;
  watch: UseFormWatch<T>;
  setValue: UseFormSetValue<T>;
  countryFieldName?: string;
  cityFieldName?: string;
  districtFieldName?: string;
  errors?: Record<string, { message?: string } | undefined>;
}

/** Ülke → il → ilçe seçimi — PanelUI `Select` (il/ilçe listesi uzun olduğu için aranabilir). */
export function FarmLocationFields<T extends FarmLocationFormValues>({
  control,
  watch,
  setValue,
  countryFieldName = 'countryCode',
  cityFieldName = 'cityId',
  districtFieldName = 'districtId',
  errors,
}: FarmLocationFieldsProps<T>) {
  const { t } = useTranslation('farms');
  const countryCode = watch(countryFieldName as FieldPath<T>) as string | undefined;
  const cityId = watch(cityFieldName as FieldPath<T>) as string | undefined;
  const districtId = watch(districtFieldName as FieldPath<T>) as string | undefined;

  const { data: cityTaxonomy, isLoading: citiesLoading } = useCities(countryCode);
  const districts = cityTaxonomy ? getDistrictsFromTaxonomy(cityTaxonomy, cityId) : [];

  useEffect(() => {
    if (districtId && districts.length > 0 && !districts.some((d) => d._id === districtId)) {
      setValue(districtFieldName as FieldPath<T>, '' as never);
    }
  }, [cityId, districtId, districts, setValue, districtFieldName]);

  const countryError = errors?.[countryFieldName]?.message;
  const cityError = errors?.[cityFieldName]?.message;

  return (
    <>
      <Field invalid={!!countryError}>
        <Field.Label>{t('country')}</Field.Label>
        <Controller
          control={control}
          name={countryFieldName as FieldPath<T>}
          render={({ field: { onChange, value } }) => (
            <Select
              value={(value as string) || undefined}
              onValueChange={(v) => {
                onChange(v);
                setValue(cityFieldName as FieldPath<T>, '' as never);
                setValue(districtFieldName as FieldPath<T>, '' as never);
              }}
              placeholder={t('countryPlaceholder')}
              title={t('country')}
              accessibilityLabel={t('country')}
            >
              {/* Ülke listesi web ile aynı sabitten gelir; etiketler i18n'den (common:countries). */}
              {COUNTRIES.map((c) => (
                <Select.Item key={c.code} value={c.code} label={t(`common:countries.${c.code}`)} />
              ))}
            </Select>
          )}
        />
        {countryError ? <Field.Error>{countryError}</Field.Error> : null}
      </Field>

      {countryCode ? (
        <View className="flex-row gap-3">
          <Field className="flex-1" invalid={!!cityError}>
            <Field.Label>{t('city')}</Field.Label>
            <Controller
              control={control}
              name={cityFieldName as FieldPath<T>}
              render={({ field: { onChange, value } }) => (
                <Select
                  value={(value as string) || undefined}
                  onValueChange={(v) => {
                    onChange(v);
                    setValue(districtFieldName as FieldPath<T>, '' as never);
                  }}
                  placeholder={citiesLoading ? t('cityLoading') : t('cityPlaceholder')}
                  title={t('city')}
                  accessibilityLabel={t('city')}
                  searchable
                  searchPlaceholder={t('citySearch')}
                  emptyMessage={t('cityEmpty')}
                  disabled={citiesLoading || !cityTaxonomy}
                  sheetProps={{ size: 'full' }}
                >
                  {(cityTaxonomy?.cities ?? []).map((c) => (
                    <Select.Item key={c._id} value={c._id} label={c.label} />
                  ))}
                </Select>
              )}
            />
            {cityError ? <Field.Error>{cityError}</Field.Error> : null}
          </Field>

          <Field className="flex-1">
            <Field.Label>{t('district')}</Field.Label>
            <Controller
              control={control}
              name={districtFieldName as FieldPath<T>}
              render={({ field: { onChange, value } }) => (
                <Select
                  value={(value as string) || undefined}
                  onValueChange={onChange}
                  placeholder={t('districtPlaceholder')}
                  title={t('district')}
                  accessibilityLabel={t('district')}
                  searchable
                  searchPlaceholder={t('districtSearch')}
                  emptyMessage={t('districtEmpty')}
                  disabled={districts.length === 0}
                  sheetProps={{ size: 'full' }}
                >
                  {districts.map((d) => (
                    <Select.Item key={d._id} value={d._id} label={d.label} />
                  ))}
                </Select>
              )}
            />
          </Field>
        </View>
      ) : null}
    </>
  );
}
