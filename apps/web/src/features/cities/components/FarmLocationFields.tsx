import type { Control, FieldPath, UseFormSetValue, UseFormWatch } from 'react-hook-form';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  SearchableSelect,
  cn,
} from '@repo/ui';
import { COUNTRIES, getCountryByCode } from '@/core/constants/countries';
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
  isPartner?: boolean;
  /** Dikey boşluk sınıfı — dialoglarda sıkı, sayfalarda geniş kullanım için */
  className?: string;
  /** İl/ilçe grid'inin gap sınıfı */
  gridClassName?: string;
  /** Özel form alan isimleri — varsayılan: countryCode, cityId, districtId */
  countryFieldName?: string;
  cityFieldName?: string;
  districtFieldName?: string;
}

export function FarmLocationFields<T extends FarmLocationFormValues>({
  control,
  watch,
  setValue,
  isPartner = false,
  className,
  gridClassName,
  countryFieldName = 'countryCode',
  cityFieldName = 'cityId',
  districtFieldName = 'districtId',
}: FarmLocationFieldsProps<T>) {
  const { t } = useTranslation('farms');
  const countryCode = watch(countryFieldName as FieldPath<T>) as string | undefined;
  const cityId = watch(cityFieldName as FieldPath<T>) as string | undefined;
  const districtId = watch(districtFieldName as FieldPath<T>) as string | undefined;

  const { data: cityTaxonomy, isLoading: citiesLoading } = useCities(countryCode, isPartner);

  const taxonomy = cityTaxonomy;
  const districts = taxonomy ? getDistrictsFromTaxonomy(taxonomy, cityId) : [];

  const country = countryCode ? getCountryByCode(countryCode) : undefined;
  const regionLabel = country ? t(`regionLabel.${country.regionType}`) : t('city');
  const subregionLabel = country ? t(`subregionLabel.${country.subregionType}`) : t('district');

  useEffect(() => {
    if (
      districtId &&
      districts.length > 0 &&
      !districts.some((district) => district._id === districtId)
    ) {
      setValue(districtFieldName as FieldPath<T>, '' as never);
    }
  }, [cityId, districtId, districts, setValue, districtFieldName]);

  const countryOptions = COUNTRIES.map((c) => ({
    code: c.code,
    label: t(`common:countries.${c.code}`),
  }));

  const cityOptions = taxonomy
    ? taxonomy.cities.map((c) => ({ code: c._id, label: c.label }))
    : [];

  const districtOptions = districts.map((d) => ({
    code: d._id,
    label: d.label,
  }));

  return (
    <div className={cn('space-y-2', className)}>
      <FormField
        control={control}
        name={countryFieldName as FieldPath<T>}
        render={({ field }) => (
          <FormItem>
            <FormLabel>{t('country')}</FormLabel>
            <FormControl>
              <SearchableSelect
                value={field.value as string}
                onValueChange={(value) => {
                  field.onChange(value);
                  setValue(cityFieldName as FieldPath<T>, '' as never);
                  setValue(districtFieldName as FieldPath<T>, '' as never);
                }}
                options={countryOptions}
                placeholder={t('countryPlaceholder')}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      {countryCode && (
        <div className={cn('grid grid-cols-2 gap-2', gridClassName)}>
          <FormField
            control={control}
            name={cityFieldName as FieldPath<T>}
            render={({ field }) => (
              <FormItem>
                <FormLabel>{regionLabel}</FormLabel>
                <FormControl>
                  <SearchableSelect
                    value={field.value as string}
                    onValueChange={(value) => {
                      field.onChange(value);
                      setValue(districtFieldName as FieldPath<T>, '' as never);
                    }}
                    options={cityOptions}
                    placeholder={t('cityPlaceholder')}
                    searchPlaceholder={t('citySearch')}
                    emptyMessage={t('cityEmpty')}
                    disabled={citiesLoading || !taxonomy}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={control}
            name={districtFieldName as FieldPath<T>}
            render={({ field }) => (
              <FormItem>
                <FormLabel>{subregionLabel}</FormLabel>
                <FormControl>
                  <SearchableSelect
                    value={(field.value as string) || undefined}
                    onValueChange={field.onChange}
                    options={districtOptions}
                    placeholder={t('districtPlaceholder')}
                    searchPlaceholder={t('districtSearch')}
                    emptyMessage={t('districtEmpty')}
                    disabled={districtOptions.length === 0}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
      )}
    </div>
  );
}
