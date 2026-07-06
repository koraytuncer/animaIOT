import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import type { Control, FieldPath, UseFormSetValue, UseFormWatch } from 'react-hook-form';
import { Controller } from 'react-hook-form';
import { View } from 'react-native';
import { FormMessage, Label, Select } from '@/components/ui';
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

  // Ülke listesi web ile aynı sabitten gelir; etiketler i18n'den (common:countries).
  const countryOptions = COUNTRIES.map((c) => ({ code: c.code, label: t(`common:countries.${c.code}`) }));
  const cityOptions = cityTaxonomy ? cityTaxonomy.cities.map((c) => ({ code: c._id, label: c.label })) : [];
  const districtOptions = districts.map((d) => ({ code: d._id, label: d.label }));

  return (
    <View className="gap-4">
      <View>
        <Label>{t('country')}</Label>
        <Controller
          control={control}
          name={countryFieldName as FieldPath<T>}
          render={({ field: { onChange, value } }) => (
            <Select
              value={value as string}
              onValueChange={(v) => {
                onChange(v);
                setValue(cityFieldName as FieldPath<T>, '' as never);
                setValue(districtFieldName as FieldPath<T>, '' as never);
              }}
              options={countryOptions}
              placeholder={t('countryPlaceholder')}
            />
          )}
        />
        <FormMessage>{errors?.[countryFieldName]?.message}</FormMessage>
      </View>

      {countryCode && (
        <View className="flex-row gap-3">
          <View className="flex-1">
            <Label>{t('city')}</Label>
            <Controller
              control={control}
              name={cityFieldName as FieldPath<T>}
              render={({ field: { onChange, value } }) => (
                <Select
                  value={value as string}
                  onValueChange={(v) => {
                    onChange(v);
                    setValue(districtFieldName as FieldPath<T>, '' as never);
                  }}
                  options={cityOptions}
                  placeholder={t('cityPlaceholder')}
                  searchPlaceholder={t('citySearch')}
                  emptyMessage={t('cityEmpty')}
                  disabled={citiesLoading || !cityTaxonomy}
                />
              )}
            />
            <FormMessage>{errors?.[cityFieldName]?.message}</FormMessage>
          </View>
          <View className="flex-1">
            <Label>{t('district')}</Label>
            <Controller
              control={control}
              name={districtFieldName as FieldPath<T>}
              render={({ field: { onChange, value } }) => (
                <Select
                  value={(value as string) || undefined}
                  onValueChange={onChange}
                  options={districtOptions}
                  placeholder={t('districtPlaceholder')}
                  searchPlaceholder={t('districtSearch')}
                  emptyMessage={t('districtEmpty')}
                  disabled={districtOptions.length === 0}
                />
              )}
            />
          </View>
        </View>
      )}
    </View>
  );
}
