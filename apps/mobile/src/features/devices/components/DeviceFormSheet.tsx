import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Button, FormMessage, Label } from '@/components/ui';
import { Select } from '@/components/ui/select';
import { AppBottomSheet } from '@/components/widgets';
import { useCreateDevice } from '../hooks/useDevices';
import { deviceCreateSchema, type DeviceCreateValues } from '../schemas/deviceSchema';

const MOCK_DEVICES = [
  { code: 'ESP32-SENSOR-001', label: 'ESP32 Sensör Modülü #1' },
  { code: 'ESP32-SENSOR-002', label: 'ESP32 Sensör Modülü #2' },
];

interface DeviceFormSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  farmId: string;
}

export function DeviceFormSheet({ open, onOpenChange, farmId }: DeviceFormSheetProps) {
  const { t } = useTranslation('devices');
  const createDevice = useCreateDevice();

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<DeviceCreateValues>({
    resolver: zodResolver(deviceCreateSchema),
    defaultValues: { deviceCode: '' },
  });

  useEffect(() => {
    if (open) reset({ deviceCode: '' });
  }, [open, reset]);

  function onSubmit(values: DeviceCreateValues) {
    createDevice.mutate({ ...values, farmId }, { onSuccess: () => onOpenChange(false) });
  }

  const deviceOptions = MOCK_DEVICES.map((d) => ({ code: d.code, label: d.label }));

  return (
    <AppBottomSheet open={open} onOpenChange={onOpenChange} title={t('newTitle')} snapPoints={['50%']}>
      <View className="gap-4">
        <View>
          <Label>{t('device')}</Label>
          <Controller
            control={control}
            name="deviceCode"
            render={({ field: { onChange, value } }) => (
              <Select
                value={value}
                onValueChange={onChange}
                options={deviceOptions}
                placeholder={t('devicePlaceholder')}
              />
            )}
          />
          <FormMessage>{errors.deviceCode?.message}</FormMessage>
        </View>

        <View className="flex-row gap-3 pt-2">
          <Button variant="outline" className="flex-1" onPress={() => onOpenChange(false)}>
            {t('common:actions.cancel')}
          </Button>
          <Button onPress={handleSubmit(onSubmit)} loading={createDevice.isPending} className="flex-1">
            {t('common:actions.save')}
          </Button>
        </View>
      </View>
    </AppBottomSheet>
  );
}
