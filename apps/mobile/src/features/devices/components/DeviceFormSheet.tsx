import { zodResolver } from '@hookform/resolvers/zod';
import { BottomSheet, Button, Input } from 'panelui-native';
import { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { SheetKeyboardSpacer } from '@/ui';
import { useClaimDevice } from '../hooks/useDevices';
import { deviceClaimSchema, type DeviceClaimValues } from '../schemas/deviceSchema';

const EMPTY_VALUES: DeviceClaimValues = { deviceCode: '', pairingCode: '' };

interface DeviceFormSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  farmId: string;
}

/**
 * Cihaz ekleme — çiftçi, envanterdeki cihazı kodu ve kutudaki aktivasyon koduyla çiftliğine bağlar
 * (web'deki DeviceFormDialog ile aynı akış). PanelUI `BottomSheet` + `Input`.
 */
export function DeviceFormSheet({ open, onOpenChange, farmId }: DeviceFormSheetProps) {
  const { t } = useTranslation('devices');
  const claimDevice = useClaimDevice();

  const { control, handleSubmit, reset } = useForm<DeviceClaimValues>({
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
    <BottomSheet open={open} onOpenChange={onOpenChange}>
      <BottomSheet.Content>
        <BottomSheet.Header title={t('newTitle')} />
        <BottomSheet.Body contentContainerStyle={{ gap: 16 }} keyboardShouldPersistTaps="handled">
          <Controller
            control={control}
            name="deviceCode"
            render={({ field: { onChange, onBlur, value }, fieldState: { error } }) => (
              <Input
                label={t('deviceCode')}
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                errorMessage={error?.message}
                placeholder={t('deviceCodePlaceholder')}
                autoCapitalize="characters"
                autoCorrect={false}
                avoidKeyboard
              />
            )}
          />
          <Controller
            control={control}
            name="pairingCode"
            render={({ field: { onChange, onBlur, value }, fieldState: { error } }) => (
              <Input
                label={t('pairingCode')}
                description={t('pairingCodeHint')}
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                errorMessage={error?.message}
                placeholder={t('pairingCodePlaceholder')}
                autoCapitalize="characters"
                autoCorrect={false}
                maxLength={8}
                avoidKeyboard
              />
            )}
          />
        </BottomSheet.Body>
        <BottomSheet.Footer className="flex-row gap-3">
          <Button variant="outline" className="flex-1" onPress={() => onOpenChange(false)}>
            {t('common:actions.cancel')}
          </Button>
          <Button className="flex-1" onPress={() => handleSubmit(onSubmit)()} loading={claimDevice.isPending}>
            {t('claimAction')}
          </Button>
        </BottomSheet.Footer>
        {/* Klavye açılınca sheet aksiyonlarıyla birlikte klavyenin üstüne çıkar. */}
        <SheetKeyboardSpacer />
      </BottomSheet.Content>
    </BottomSheet>
  );
}
