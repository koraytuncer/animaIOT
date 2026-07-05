import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Modal, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, FormMessage, Input, Label, Text } from '@/components/ui';
import { FarmLocationFields } from '@/features/cities/components/FarmLocationFields';
import { useCreateFarm, useUpdateFarm } from '../hooks/useFarms';
import { farmSchema, type FarmFormValues } from '../schemas/farmSchema';
import type { Farm } from '../types/farmTypes';

const EMPTY_VALUES: FarmFormValues = { name: '', countryCode: 'TR', cityId: '', districtId: '' };

interface FarmFormSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  farm?: Farm | null;
}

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
    <Modal visible={open} animationType="slide" onRequestClose={() => onOpenChange(false)}>
      <SafeAreaView className="flex-1 bg-background">
        <View className="flex-row items-center justify-between border-b border-border px-4 py-3">
          <Text className="text-lg font-semibold text-foreground">
            {isEdit ? t('editTitle') : t('newTitle')}
          </Text>
          <Button variant="ghost" size="sm" onPress={() => onOpenChange(false)}>
            {t('common:actions.cancel', { defaultValue: 'İptal' })}
          </Button>
        </View>

        <View className="flex-1 gap-4 p-4">
          <View>
            <Label>{t('name')}</Label>
            <Controller
              control={control}
              name="name"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input value={value} onChangeText={onChange} onBlur={onBlur} placeholder={t('namePlaceholder')} />
              )}
            />
            <FormMessage>{errors.name?.message}</FormMessage>
          </View>

          <FarmLocationFields control={control} watch={watch} setValue={setValue} errors={errors} />

          <Button onPress={handleSubmit(onSubmit)} loading={isSaving} className="mt-2">
            {isEdit ? t('common:actions.update', { defaultValue: 'Güncelle' }) : t('common:actions.save', { defaultValue: 'Kaydet' })}
          </Button>
        </View>
      </SafeAreaView>
    </Modal>
  );
}
