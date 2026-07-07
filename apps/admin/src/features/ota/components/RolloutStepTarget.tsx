import type { FirmwareRolloutInput } from '@/features/firmware/schemas/firmwareSchema';
import type { AdminDevice } from '@/features/devices/types/deviceTypes';
import type { PartnerListItem } from '@/features/partners/types/partnerTypes';
import { RolloutTargetType } from '@repo/types';
import { Badge, cn } from '@repo/ui';
import { AlertCircle } from 'lucide-react';
import { useFormContext } from 'react-hook-form';
import { ROLLOUT_COPY } from '@/lib/adminCopy';
import { getDevicePartnerId } from './rollout-wizard.utils';
import { TARGET_TYPE_OPTIONS } from './rollout-wizard.constants';
import { RolloutDeviceSelectionTable } from './RolloutDeviceSelectionTable';
import { RolloutPartnerMultiSelect } from './RolloutPartnerMultiSelect';

interface RolloutStepTargetProps {
  partners: PartnerListItem[];
  devices: AdminDevice[];
  compatibleDevices: AdminDevice[];
  partnerTargetDevices: AdminDevice[];
  partnerTargetDevicesTotal: number;
  otaDisabledCount: number;
  onTogglePartner: (id: string) => void;
}

export function RolloutStepTarget({
  partners,
  devices,
  compatibleDevices,
  partnerTargetDevices,
  partnerTargetDevicesTotal,
  otaDisabledCount,
  onTogglePartner,
}: RolloutStepTargetProps) {
  const form = useFormContext<FirmwareRolloutInput>();
  const watchedTargetType = form.watch('targetType');
  const watchedTargetPartnerIds = form.watch('targetPartnerIds') ?? [];
  const watchedTargetDeviceIds = form.watch('targetDeviceIds') ?? [];

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">{ROLLOUT_COPY.targetStep.hint}</p>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {TARGET_TYPE_OPTIONS.map((opt) => {
          const Icon = opt.icon;
          const isSelected = watchedTargetType === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => form.setValue('targetType', opt.value)}
              className={cn(
                'flex flex-col items-start gap-2.5 rounded-xl border p-4 text-left transition-all hover:bg-accent',
                isSelected ? 'border-primary bg-primary/5 ring-1 ring-primary' : 'border-border',
              )}
            >
              <div
                className={cn(
                  'flex size-9 items-center justify-center rounded-lg',
                  isSelected ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground',
                )}
              >
                <Icon className="size-4.5" />
              </div>
              <div>
                <span className={cn('text-sm font-semibold', isSelected && 'text-primary')}>
                  {opt.label}
                </span>
                <p className="mt-0.5 text-xs text-muted-foreground">{opt.description}</p>
              </div>
            </button>
          );
        })}
      </div>

      {otaDisabledCount > 0 && (
        <div className="flex items-start gap-2 rounded-lg border border-warning/30 bg-warning/10 p-3">
          <AlertCircle className="mt-0.5 size-4 shrink-0 text-warning" />
          <p className="text-sm">
            <span className="font-medium text-warning">
              {otaDisabledCount} {ROLLOUT_COPY.targetStep.otaDisabledPrefix}
            </span>{' '}
            <span className="text-muted-foreground">{ROLLOUT_COPY.targetStep.otaDisabledSuffix}</span>
          </p>
        </div>
      )}

      {watchedTargetType === RolloutTargetType.All && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              {ROLLOUT_COPY.targetStep.affectedDevices}
            </p>
            <Badge variant="outline" className="border-primary/20 bg-primary/5 text-xs text-primary">
              {ROLLOUT_COPY.targetStep.deviceCount(compatibleDevices.length)}
            </Badge>
          </div>
          <RolloutDeviceSelectionTable devices={compatibleDevices} readOnly />
        </div>
      )}

      {watchedTargetType === RolloutTargetType.Partners && (
        <div className="space-y-3">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            {ROLLOUT_COPY.targetStep.selectPartner}
          </p>
          <RolloutPartnerMultiSelect
            partners={partners}
            selectedIds={watchedTargetPartnerIds}
            onToggle={onTogglePartner}
            getDeviceLabel={(partnerId) => {
              const partnerTotalCount = devices.filter((d) => getDevicePartnerId(d) === partnerId).length;
              const partnerCompatibleCount = compatibleDevices.filter(
                (d) => getDevicePartnerId(d) === partnerId,
              ).length;
              if (partnerTotalCount === 0) return ROLLOUT_COPY.targetStep.partnerDeviceLabel.none;
              if (partnerCompatibleCount === partnerTotalCount) {
                return ROLLOUT_COPY.targetStep.partnerDeviceLabel.all(partnerTotalCount);
              }
              return ROLLOUT_COPY.targetStep.partnerDeviceLabel.partial(
                partnerCompatibleCount,
                partnerTotalCount,
              );
            }}
          />
          {form.formState.errors.targetPartnerIds && (
            <p className="text-sm text-destructive">{form.formState.errors.targetPartnerIds.message}</p>
          )}

          {watchedTargetPartnerIds.length > 0 && (
            <div className="space-y-2 pt-1">
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                {ROLLOUT_COPY.targetStep.affectedPartnerDevices}
              </p>
              {form.formState.errors.targetDeviceIds && (
                <p className="text-sm text-destructive">{form.formState.errors.targetDeviceIds.message}</p>
              )}
              {partnerTargetDevices.length === 0 ? (
                <div className="flex items-center gap-2 rounded-lg border border-dashed p-4 text-muted-foreground">
                  <AlertCircle className="size-4 shrink-0" />
                  <span className="text-sm">
                    {partnerTargetDevicesTotal === 0
                      ? ROLLOUT_COPY.targetStep.noPartnerDevices
                      : ROLLOUT_COPY.targetStep.incompatiblePartnerDevices(partnerTargetDevicesTotal)}
                  </span>
                </div>
              ) : (
                <RolloutDeviceSelectionTable
                  devices={partnerTargetDevices}
                  selectedIds={watchedTargetDeviceIds}
                  onSelectionChange={(ids) => form.setValue('targetDeviceIds', ids)}
                />
              )}
            </div>
          )}
        </div>
      )}

      {watchedTargetType === RolloutTargetType.Devices && (
        <div className="space-y-2">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            {ROLLOUT_COPY.targetStep.selectDevices}
          </p>
          <RolloutDeviceSelectionTable
            devices={compatibleDevices}
            selectedIds={watchedTargetDeviceIds}
            onSelectionChange={(ids) => form.setValue('targetDeviceIds', ids)}
          />
          {form.formState.errors.targetDeviceIds && (
            <p className="text-sm text-destructive">{form.formState.errors.targetDeviceIds.message}</p>
          )}
        </div>
      )}
    </div>
  );
}
