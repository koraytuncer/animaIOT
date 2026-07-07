import type { FirmwareVersion } from '@/features/firmware/types/firmwareTypes';
import { AlertCircle } from 'lucide-react';
import { useFormContext } from 'react-hook-form';
import type { FirmwareRolloutInput } from '@/features/firmware/schemas/firmwareSchema';
import { ROLLOUT_COPY } from '@/lib/adminCopy';
import { RolloutFirmwareCard } from './RolloutFirmwareCard';

interface RolloutStepFirmwareProps {
  firmwares: FirmwareVersion[];
}

export function RolloutStepFirmware({ firmwares }: RolloutStepFirmwareProps) {
  const form = useFormContext<FirmwareRolloutInput>();
  const watchedFirmwareId = form.watch('firmwareId');

  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">{ROLLOUT_COPY.firmwareStep.hint}</p>
      {firmwares.length === 0 ? (
        <div className="flex items-center gap-2 rounded-lg border border-dashed p-6 text-muted-foreground">
          <AlertCircle className="size-4" />
          <span className="text-sm">{ROLLOUT_COPY.firmwareStep.empty}</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {firmwares.map((fw) => (
            <RolloutFirmwareCard
              key={fw._id}
              fw={fw}
              selected={watchedFirmwareId === fw._id}
              onSelect={() => form.setValue('firmwareId', fw._id)}
            />
          ))}
        </div>
      )}
      {form.formState.errors.firmwareId && (
        <p className="text-sm text-destructive">{form.formState.errors.firmwareId.message}</p>
      )}
    </div>
  );
}
