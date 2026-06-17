import type { Control, FieldPath, UseFormSetValue, UseFormWatch } from 'react-hook-form';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { SearchableSelect } from '@/components/common/SearchableSelect';
import type { CityTaxonomy } from '../types/cityTaxonomyTypes';
import { getDistrictsFromTaxonomy } from '../types/cityTaxonomyTypes';

export type FarmLocationFormValues = {
  cityId: string;
  districtId?: string;
};

interface FarmLocationFieldsProps<T extends FarmLocationFormValues> {
  taxonomy: CityTaxonomy;
  control: Control<T>;
  watch: UseFormWatch<T>;
  setValue: UseFormSetValue<T>;
}

export function FarmLocationFields<T extends FarmLocationFormValues>({
  taxonomy,
  control,
  watch,
  setValue,
}: FarmLocationFieldsProps<T>) {
  const { t } = useTranslation('farms');
  const cityId = watch('cityId' as FieldPath<T>) as string | undefined;
  const districtId = watch('districtId' as FieldPath<T>) as string | undefined;
  const districts = getDistrictsFromTaxonomy(taxonomy, cityId);

  useEffect(() => {
    if (
      districtId &&
      districts.length > 0 &&
      !districts.some((district) => district._id === districtId)
    ) {
      setValue('districtId' as FieldPath<T>, '' as never);
    }
  }, [cityId, districtId, districts, setValue]);

  const cityOptions = taxonomy.cities.map((c) => ({
    code: c._id,
    label: c.label,
  }));

  const districtOptions = districts.map((d) => ({
    code: d._id,
    label: d.label,
  }));

  return (
    <div className="grid grid-cols-2 gap-2">
      <FormField
        control={control}
        name={'cityId' as FieldPath<T>}
        render={({ field }) => (
          <FormItem>
            <FormLabel>{t('city')}</FormLabel>
            <FormControl>
              <SearchableSelect
                value={field.value as string}
                onValueChange={(value) => {
                  field.onChange(value);
                  setValue('districtId' as FieldPath<T>, '' as never);
                }}
                options={cityOptions}
                placeholder={t('cityPlaceholder')}
                searchPlaceholder={t('citySearch')}
                emptyMessage={t('cityEmpty')}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={control}
        name={'districtId' as FieldPath<T>}
        render={({ field }) => (
          <FormItem>
            <FormLabel>{t('district')}</FormLabel>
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
  );
}
