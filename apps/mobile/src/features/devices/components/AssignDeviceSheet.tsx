import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Button, FormMessage, Label } from '@/components/ui';
import { Select } from '@/components/ui/select';
import { AppBottomSheet } from '@/components/widgets';
import { useAssignDevice } from '../hooks/useDevices';
import { assignmentSchema, type AssignmentFormValues } from '../schemas/deviceSchema';

interface AnimalOption {
  _id: string;
  earTag: string;
  name?: string;
}

interface AssignDeviceSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  deviceId: string | null;
  animals: AnimalOption[];
}

export function AssignDeviceSheet({ open, onOpenChange, deviceId, animals }: AssignDeviceSheetProps) {
  const { t } = useTranslation('devices');
  const assignDevice = useAssignDevice();

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<AssignmentFormValues>({
    resolver: zodResolver(assignmentSchema),
    defaultValues: { animalId: '' },
  });

  useEffect(() => {
    if (open) reset({ animalId: '' });
  }, [open, reset]);

  function onSubmit(values: AssignmentFormValues) {
    if (!deviceId) return;
    assignDevice.mutate(
      { deviceId, animalId: values.animalId },
      { onSuccess: () => onOpenChange(false) },
    );
  }

  const animalOptions = animals.map((a) => ({
    code: a._id,
    label: `${a.earTag}${a.name ? ` - ${a.name}` : ''}`,
  }));

  return (
    <AppBottomSheet open={open} onOpenChange={onOpenChange} title={t('assignTitle')} snapPoints={['50%']}>
      <View className="gap-4">
        <View>
          <Label>{t('assignAnimal')}</Label>
          <Controller
            control={control}
            name="animalId"
            render={({ field: { onChange, value } }) => (
              <Select
                value={value}
                onValueChange={onChange}
                options={animalOptions}
                placeholder={t('assignAnimalPlaceholder')}
                searchPlaceholder={t('common:search.placeholder')}
                emptyMessage={t('common:status.noResults')}
              />
            )}
          />
          <FormMessage>{errors.animalId?.message}</FormMessage>
        </View>

        <View className="flex-row gap-3 pt-2">
          <Button variant="outline" className="flex-1" onPress={() => onOpenChange(false)}>
            {t('common:actions.cancel')}
          </Button>
          <Button onPress={handleSubmit(onSubmit)} loading={assignDevice.isPending} className="flex-1">
            {t('common:actions.assign')}
          </Button>
        </View>
      </View>
    </AppBottomSheet>
  );
}
