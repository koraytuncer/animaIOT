import { zodResolver } from '@hookform/resolvers/zod';
import { BottomSheet, Button, Field, Select } from 'panelui-native';
import { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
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

/** Cihazı hayvana atama — PanelUI `BottomSheet` + aranabilir `Select`. */
export function AssignDeviceSheet({ open, onOpenChange, deviceId, animals }: AssignDeviceSheetProps) {
  const { t } = useTranslation('devices');
  const assignDevice = useAssignDevice();

  const { control, handleSubmit, reset } = useForm<AssignmentFormValues>({
    resolver: zodResolver(assignmentSchema),
    defaultValues: { animalId: '' },
  });

  useEffect(() => {
    if (open) reset({ animalId: '' });
  }, [open, reset]);

  function onSubmit(values: AssignmentFormValues) {
    if (!deviceId) return;
    assignDevice.mutate({ deviceId, animalId: values.animalId }, { onSuccess: () => onOpenChange(false) });
  }

  return (
    <BottomSheet open={open} onOpenChange={onOpenChange}>
      <BottomSheet.Content>
        <BottomSheet.Header title={t('assignTitle')} />
        <BottomSheet.Body>
          <Controller
            control={control}
            name="animalId"
            render={({ field: { onChange, value }, fieldState: { error } }) => (
              <Field invalid={!!error}>
                <Field.Label>{t('assignAnimal')}</Field.Label>
                <Select
                  value={value || undefined}
                  onValueChange={onChange}
                  placeholder={t('assignAnimalPlaceholder')}
                  title={t('assignAnimal')}
                  accessibilityLabel={t('assignAnimal')}
                  searchable
                  searchPlaceholder={t('common:search.placeholder')}
                  emptyMessage={t('common:status.noResults')}
                >
                  {animals.map((a) => (
                    <Select.Item key={a._id} value={a._id} label={`${a.earTag}${a.name ? ` - ${a.name}` : ''}`} />
                  ))}
                </Select>
                {error?.message ? <Field.Error>{error.message}</Field.Error> : null}
              </Field>
            )}
          />
        </BottomSheet.Body>
        <BottomSheet.Footer className="flex-row gap-3">
          <Button variant="outline" className="flex-1" onPress={() => onOpenChange(false)}>
            {t('common:actions.cancel')}
          </Button>
          <Button className="flex-1" onPress={() => handleSubmit(onSubmit)()} loading={assignDevice.isPending}>
            {t('common:actions.assign')}
          </Button>
        </BottomSheet.Footer>
      </BottomSheet.Content>
    </BottomSheet>
  );
}
