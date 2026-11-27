import { zodResolver } from '@hookform/resolvers/zod';
import { BottomSheet, Button, Input } from 'panelui-native';
import { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { FarmLocationFields } from '@/features/cities/components/FarmLocationFields';
import { SheetKeyboardSpacer } from '@/ui';
import { useCreateFarm, useUpdateFarm } from '../hooks/useFarms';
import { farmSchema, type FarmFormValues } from '../schemas/farmSchema';
import type { Farm } from '../types/farmTypes';

const EMPTY_VALUES: FarmFormValues = { name: '', countryCode: 'TR', cityId: '', districtId: '' };

interface FarmFormSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  farm?: Farm | null;
}

/** Çiftlik ekle/düzenle — PanelUI `BottomSheet` (başlık sabit, alanlar kayar, aksiyonlar altta). */
export function FarmFormSheet({ open, onOpenChange, farm }: FarmFormSheetProps) {
  const { t } = useTranslation('farms');
  const isEdit = Boolean(farm);
  const createFarm = useCreateFarm();
  const updateFarm = useUpdateFarm();
  const isSaving = createFarm.isPending || updateFarm.isPending;

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<FarmFormValues>({
    resolver: zodResolver(farmSchema),
    defaultValues: EMPTY_VALUES,
  });

  // Form sheet açılırken sıfırlanır (kapanışta değil — kapanma animasyonunda alanlar boşalmasın).
  useEffect(() => {
    if (!open) return;
    if (farm) {
      reset({
        name: farm.name,
        countryCode: farm.countryCode ?? 'TR',
        cityId: farm.cityId,
        districtId: farm.districtId ?? '',
      });
    } else {
      reset(EMPTY_VALUES);
    }
  }, [open, farm, reset]);

  function onSubmit(values: FarmFormValues) {
    const payload: FarmFormValues = { ...values, districtId: values.districtId || undefined };
    if (isEdit && farm) {
      updateFarm.mutate({ id: farm._id, input: payload }, { onSuccess: () => onOpenChange(false) });
    } else {
      createFarm.mutate(payload, { onSuccess: () => onOpenChange(false) });
    }
  }

  return (
    <BottomSheet open={open} onOpenChange={onOpenChange}>
      <BottomSheet.Content>
        <BottomSheet.Header title={isEdit ? t('editTitle') : t('newTitle')} />
        <BottomSheet.Body contentContainerStyle={{ gap: 16 }} keyboardShouldPersistTaps="handled">
          <Controller
            control={control}
            name="name"
            render={({ field: { onChange, onBlur, value }, fieldState: { error } }) => (
              <Input
                label={t('name')}
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                errorMessage={error?.message}
                placeholder={t('namePlaceholder')}
                avoidKeyboard
              />
            )}
          />
          <FarmLocationFields control={control} watch={watch} setValue={setValue} errors={errors} />
        </BottomSheet.Body>
        <BottomSheet.Footer className="flex-row gap-3">
          <Button variant="outline" className="flex-1" onPress={() => onOpenChange(false)}>
            {t('common:actions.cancel')}
          </Button>
          <Button className="flex-1" onPress={() => handleSubmit(onSubmit)()} loading={isSaving}>
            {isEdit ? t('common:actions.update') : t('common:actions.save')}
          </Button>
        </BottomSheet.Footer>
        {/* Klavye açılınca sheet aksiyonlarıyla birlikte klavyenin üstüne çıkar. */}
        <SheetKeyboardSpacer />
      </BottomSheet.Content>
    </BottomSheet>
  );
}
