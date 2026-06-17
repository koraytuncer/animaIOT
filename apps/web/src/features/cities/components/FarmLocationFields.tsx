import type { Control, FieldPath, UseFormSetValue, UseFormWatch } from 'react-hook-form';
import { useEffect } from 'react';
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
  cityCode: string;
  districtCode?: string;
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
  const cityCode = watch('cityCode' as FieldPath<T>) as string | undefined;
  const districtCode = watch('districtCode' as FieldPath<T>) as string | undefined;
  const districts = getDistrictsFromTaxonomy(taxonomy, cityCode);

  useEffect(() => {
    if (
      districtCode &&
      districts.length > 0 &&
      !districts.some((district) => district.code === districtCode)
    ) {
      setValue('districtCode' as FieldPath<T>, '' as never);
    }
  }, [cityCode, districtCode, districts, setValue]);

  return (
    <div className="grid grid-cols-2 gap-2">
      <FormField
        control={control}
        name={'cityCode' as FieldPath<T>}
        render={({ field }) => (
          <FormItem>
            <FormLabel>İl</FormLabel>
            <FormControl>
              <SearchableSelect
                value={field.value as string}
                onValueChange={(value) => {
                  field.onChange(value);
                  setValue('districtCode' as FieldPath<T>, '' as never);
                }}
                options={taxonomy.cities}
                placeholder="İl seçin"
                searchPlaceholder="İl ara..."
                emptyMessage="İl bulunamadı"
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={control}
        name={'districtCode' as FieldPath<T>}
        render={({ field }) => (
          <FormItem>
            <FormLabel>İlçe</FormLabel>
            <FormControl>
              <SearchableSelect
                value={(field.value as string) || undefined}
                onValueChange={field.onChange}
                options={districts}
                placeholder="İlçe seçin (opsiyonel)"
                searchPlaceholder="İlçe ara..."
                emptyMessage="İlçe bulunamadı"
                disabled={districts.length === 0}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  );
}
