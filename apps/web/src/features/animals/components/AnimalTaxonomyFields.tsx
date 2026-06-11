import type { Control, FieldPath, UseFormSetValue, UseFormWatch } from 'react-hook-form';
import { useEffect } from 'react';
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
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
      <div className="grid grid-cols-2 gap-2">
        <FormField
          control={control}
          name={'animalType' as FieldPath<T>}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Hayvan Tipi</FormLabel>
              <Select
                value={field.value as string}
                onValueChange={(value) => {
                  field.onChange(value);
                  setValue('breed' as FieldPath<T>, '' as never);
                }}
              >
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Tip seçin" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {taxonomy.types.map((type) => (
                    <SelectItem key={type.code} value={type.code}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={control}
          name={'gender' as FieldPath<T>}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Cinsiyet</FormLabel>
              <Select value={field.value as string} onValueChange={field.onChange}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Cinsiyet seçin" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {taxonomy.genders.map((g) => (
                    <SelectItem key={g.code} value={g.code}>
                      {g.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>

      <FormField
        control={control}
        name={'breed' as FieldPath<T>}
        render={({ field }) => (
          <FormItem>
            <FormLabel>Irk</FormLabel>
            <Select
              value={field.value as string}
              onValueChange={field.onChange}
              disabled={breeds.length === 0}
            >
              <FormControl>
                <SelectTrigger>
                  <SelectValue placeholder="Irk seçin" />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                {breeds.map((b) => (
                  <SelectItem key={b.code} value={b.code}>
                    {b.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <FormMessage />
          </FormItem>
        )}
      />
    </>
  );
}
