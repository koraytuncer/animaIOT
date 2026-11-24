import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslation } from 'react-i18next';
import { Plus } from 'lucide-react';
import {
  Button,
  Input,
  DatePicker,
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@repo/ui';
import { getDateLocale } from '@/core/i18n/dateLocale';
import { EarTagInput } from './EarTagInput';
import {
  animalCreateSchema,
  animalUpdateSchema,
  type AnimalCreateValues,
  type AnimalUpdateValues,
} from '../schemas/animalSchema';
import { ANIMAL_STATUS_VALUES } from '@repo/types';
import type { Animal } from '../types/animalTypes';
import type { AnimalTaxonomy } from '../types/animalTaxonomyTypes';
import { AnimalTaxonomyFields } from './AnimalTaxonomyFields';

const STATUS_KEYS = ANIMAL_STATUS_VALUES;

interface AnimalFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  taxonomy: AnimalTaxonomy;
  animal?: Animal | null;
  loading?: boolean;
  showTrigger?: boolean;
  onCreateOpen?: () => void;
  onCreate: (values: AnimalCreateValues) => void;
  onUpdate: (values: AnimalUpdateValues) => void;
}

export function AnimalFormDialog({
  open,
  onOpenChange,
  taxonomy,
  animal,
  loading,
  showTrigger = true,
  onCreateOpen,
  onCreate,
  onUpdate,
}: AnimalFormDialogProps) {
  const { t } = useTranslation('animals');
  const isEdit = Boolean(animal);

  const createForm = useForm<AnimalCreateValues>({
    resolver: zodResolver(animalCreateSchema),
    defaultValues: {
      earTag: '',
      name: '',
      gender: '',
      animalType: '',
      breed: '',
      birthDate: '',
      status: 'active',
    },
  });

  const updateForm = useForm<AnimalUpdateValues>({
    resolver: zodResolver(animalUpdateSchema),
    defaultValues: {
      earTag: '',
      name: '',
      gender: '',
      animalType: '',
      breed: '',
      birthDate: '',
      status: 'active',
    },
  });

  useEffect(() => {
    if (!open) return;
    if (animal) {
      updateForm.reset({
        earTag: animal.earTag,
        name: animal.name ?? '',
        gender: animal.gender,
        animalType: animal.animalType,
        breed: animal.breed,
        birthDate: animal.birthDate?.slice(0, 10) ?? '',
        status: animal.status,
      });
    } else {
      createForm.reset({
        earTag: '',
        name: '',
        gender: '',
        animalType: '',
        breed: '',
        birthDate: '',
        status: 'active',
      });
    }
  }, [open, animal, createForm, updateForm]);

  function handleCreateSubmit(values: AnimalCreateValues) {
    // Form burada sıfırlanmaz: istek başarısız olursa girilen değerler korunur; reset dialog açılırken yapılır.
    onCreate(values);
  }

  function handleUpdateSubmit(values: AnimalUpdateValues) {
    onUpdate(values);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {showTrigger && (
        <Button
          type="button"
          onClick={() => {
            onCreateOpen?.();
            onOpenChange(true);
          }}
        >
          <Plus className="h-4 w-4" /> {t('new')}
        </Button>
      )}
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEdit ? t('editTitle') : t('new')}</DialogTitle>
        </DialogHeader>

        {isEdit && animal ? (
          <Form {...updateForm}>
            <form onSubmit={updateForm.handleSubmit(handleUpdateSubmit)} className="space-y-4">
              <FormField
                control={updateForm.control}
                name="earTag"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('earTag')}</FormLabel>
                    <FormControl>
                      <EarTagInput
                        value={field.value}
                        onChange={field.onChange}
                        onBlur={field.onBlur}
                        excludeId={animal._id}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={updateForm.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('name')}</FormLabel>
                    <FormControl>
                      <Input placeholder={t('namePlaceholder')} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <AnimalTaxonomyFields
                taxonomy={taxonomy}
                control={updateForm.control}
                watch={updateForm.watch}
                setValue={updateForm.setValue}
              />
              <div className="grid grid-cols-2 gap-2">
                <FormField
                  control={updateForm.control}
                  name="birthDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('birthDate')}</FormLabel>
                      <FormControl>
                        <DatePicker
                          value={field.value}
                          onChange={field.onChange}
                          locale={getDateLocale()}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={updateForm.control}
                  name="status"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('statusLabel')}</FormLabel>
                      <Select value={field.value} onValueChange={field.onChange}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder={t('statusPlaceholder')} />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {STATUS_KEYS.map((s) => (
                            <SelectItem key={s} value={s}>
                              {t(`status.${s}`)}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <DialogFooter>
                <Button type="submit" loading={loading}>
                  {t('common:actions.update')}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        ) : (
          <Form {...createForm}>
            <form onSubmit={createForm.handleSubmit(handleCreateSubmit)} className="space-y-4">
              <FormField
                control={createForm.control}
                name="earTag"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('earTag')}</FormLabel>
                    <FormControl>
                      <EarTagInput
                        value={field.value}
                        onChange={field.onChange}
                        onBlur={field.onBlur}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={createForm.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('name')}</FormLabel>
                    <FormControl>
                      <Input placeholder={t('namePlaceholder')} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <AnimalTaxonomyFields
                taxonomy={taxonomy}
                control={createForm.control}
                watch={createForm.watch}
                setValue={createForm.setValue}
              />
              <div className="grid grid-cols-2 gap-2">
                <FormField
                  control={createForm.control}
                  name="birthDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('birthDate')}</FormLabel>
                      <FormControl>
                        <DatePicker
                          value={field.value}
                          onChange={field.onChange}
                          locale={getDateLocale()}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={createForm.control}
                  name="status"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('statusLabel')}</FormLabel>
                      <Select value={field.value} onValueChange={field.onChange}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder={t('statusPlaceholder')} />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {STATUS_KEYS.map((s) => (
                            <SelectItem key={s} value={s}>
                              {t(`status.${s}`)}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <DialogFooter>
                <Button type="submit" loading={loading}>
                  {t('common:actions.save')}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        )}
      </DialogContent>
    </Dialog>
  );
}
