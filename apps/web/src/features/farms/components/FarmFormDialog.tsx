import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Plus } from 'lucide-react';
import {
  Button,
  Input,
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@repo/ui';
import { FarmLocationFields } from '@/features/cities/components/FarmLocationFields';
import { farmSchema, type FarmFormValues } from '../schemas/farmSchema';
import type { Farm } from '../types/farmTypes';

interface FarmFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  farm?: Farm | null;
  loading?: boolean;
  /** false verilirse "Yeni Çiftlik" trigger butonu render edilmez (dışarıdan açılır, örn. sidebar). */
  showTrigger?: boolean;
  onCreateOpen?: () => void;
  onCreate: (values: FarmFormValues) => void;
  onUpdate: (values: FarmFormValues) => void;
}

const EMPTY_VALUES: FarmFormValues = {
  name: '',
  countryCode: 'TR',
  cityId: '',
  districtId: '',
};

export function FarmFormDialog({
  open,
  onOpenChange,
  farm,
  loading,
  showTrigger = true,
  onCreateOpen,
  onCreate,
  onUpdate,
}: FarmFormDialogProps) {
  const { t } = useTranslation('farms');
  const isEdit = Boolean(farm);

  const form = useForm<FarmFormValues>({
    resolver: zodResolver(farmSchema),
    defaultValues: EMPTY_VALUES,
  });

  useEffect(() => {
    if (!open) return;
    if (farm) {
      form.reset({
        name: farm.name,
        countryCode: farm.countryCode ?? 'TR',
        cityId: farm.cityId,
        districtId: farm.districtId ?? '',
      });
    } else {
      form.reset(EMPTY_VALUES);
    }
  }, [open, farm, form]);

  function handleSubmit(values: FarmFormValues) {
    const payload: FarmFormValues = {
      ...values,
      districtId: values.districtId || undefined,
    };

    if (isEdit) {
      onUpdate(payload);
    } else {
      // Form burada sıfırlanmaz: istek başarısız olursa girilen değerler korunur; reset dialog açılırken yapılır.
      onCreate(payload);
    }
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
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isEdit ? t('editTitle') : t('newTitle')}</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
            <FormField
              control={form.control}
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
            <FarmLocationFields
              control={form.control}
              watch={form.watch}
              setValue={form.setValue}
              className="space-y-4"
              gridClassName="gap-4"
            />
            <DialogFooter>
              <Button type="submit" loading={loading}>
                {isEdit ? t('common:actions.update') : t('common:actions.save')}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
