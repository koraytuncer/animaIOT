import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Button, FormMessage, Input, Label, Text } from '@/components/ui';
import { AppBottomSheet } from '@/components/widgets';
import { useClaimDevice } from '../hooks/useDevices';
import { deviceClaimSchema, type DeviceClaimValues } from '../schemas/deviceSchema';

const EMPTY_VALUES: DeviceClaimValues = { deviceCode: '', pairingCode: '' };

interface DeviceFormSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  farmId: string;
}

/**
 * Cihaz ekleme — çiftçi, envanterdeki cihazı kodu ve kutudaki aktivasyon koduyla
 * çiftliğine bağlar (web'deki DeviceFormDialog ile aynı akış).
 */
export function DeviceFormSheet({ open, onOpenChange, farmId }: DeviceFormSheetProps) {
  const { t } = useTranslation('devices');
  const claimDevice = useClaimDevice();

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<DeviceClaimValues>({
    resolver: zodResolver(deviceClaimSchema),
    defaultValues: EMPTY_VALUES,
  });

  // Form sheet açılırken sıfırlanır (kapanışta değil — kapanma animasyonunda alanlar boşalmasın).
  useEffect(() => {
    if (open) reset(EMPTY_VALUES);
  }, [open, reset]);

  function onSubmit(values: DeviceClaimValues) {
    claimDevice.mutate(
      { deviceCode: values.deviceCode.trim(), pairingCode: values.pairingCode.trim().toUpperCase(), farmId },
      { onSuccess: () => onOpenChange(false) },
    );
  }

  return (
    <AppBottomSheet open={open} onOpenChange={onOpenChange} title={t('newTitle')} snapPoints={['80%']}>
      <View className="gap-4">
        <View>
          <Label>{t('deviceCode')}</Label>
          <Controller
            control={control}
            name="deviceCode"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                placeholder={t('deviceCodePlaceholder')}
                autoCapitalize="characters"
                autoCorrect={false}
              />
            )}
          />
          <FormMessage>{errors.deviceCode?.message}</FormMessage>
        </View>

        <View>
          <Label>{t('pairingCode')}</Label>
          <Controller
            control={control}
            name="pairingCode"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                placeholder={t('pairingCodePlaceholder')}
                autoCapitalize="characters"
                autoCorrect={false}
                maxLength={8}
              />
            )}
          />
          {errors.pairingCode ? (
            <FormMessage>{errors.pairingCode.message}</FormMessage>
          ) : (
            <Text className="mt-1 text-xs text-muted-foreground">{t('pairingCodeHint')}</Text>
          )}
        </View>

        <View className="flex-row gap-3 pt-2">
          <Button variant="outline" className="flex-1" onPress={() => onOpenChange(false)}>
            {t('common:actions.cancel')}
          </Button>
          <Button onPress={handleSubmit(onSubmit)} loading={claimDevice.isPending} className="flex-1">
            {t('claimAction')}
          </Button>
        </View>
      </View>
    </AppBottomSheet>
  );
}
