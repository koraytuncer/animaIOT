import type { FirmwareRolloutInput } from '@/features/firmware/schemas/firmwareSchema';
import type {
  FirmwareVersion,
  RolloutResultSummary,
} from '@/features/firmware/types/firmwareTypes';
import { RolloutScheduleType, RolloutTargetType } from '@repo/types';
import { Badge } from '@repo/ui';
import { useFormContext } from 'react-hook-form';
import { ROLLOUT_COPY } from '@/lib/adminCopy';
import { formatDateTime } from '@/lib/date';
import { TARGET_TYPE_OPTIONS } from './rollout-wizard.constants';
import { RolloutSummaryRow } from './RolloutSummaryRow';

interface RolloutStepConfirmProps {
  selectedFirmware?: FirmwareVersion;
  /** Seçilen geri dönüş sürümü; yoksa cihazlar önceki sürümlerine döner. */
  rollbackFirmware?: FirmwareVersion;
  lastResult?: RolloutResultSummary | null;
}

export function RolloutStepConfirm({
  selectedFirmware,
  rollbackFirmware,
  lastResult,
}: RolloutStepConfirmProps) {
  const form = useFormContext<FirmwareRolloutInput>();
  const watchedTargetType = form.watch('targetType');
  const watchedTargetPartnerIds = form.watch('targetPartnerIds') ?? [];
  const watchedTargetDeviceIds = form.watch('targetDeviceIds') ?? [];
  const values = form.getValues();

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">{ROLLOUT_COPY.confirmStep.hint}</p>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="divide-y divide-border/60 overflow-hidden rounded-xl border bg-muted/30">
          <div className="border-b border-border/60 bg-muted/50 px-4 py-2">
            <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              {ROLLOUT_COPY.confirmStep.softwareDetails}
            </span>
          </div>
          <RolloutSummaryRow label={ROLLOUT_COPY.confirmStep.firmware}>
            <span className="font-mono font-semibold">v{selectedFirmware?.version}</span>
            {selectedFirmware && (
              <Badge variant="outline" className="ml-2 text-[10px]">
                {selectedFirmware.channel}
              </Badge>
            )}
          </RolloutSummaryRow>
          <RolloutSummaryRow label={ROLLOUT_COPY.confirmStep.hardwareType}>
            {selectedFirmware?.hardwareType ?? '—'}
          </RolloutSummaryRow>
        </div>

        <div className="divide-y divide-border/60 overflow-hidden rounded-xl border bg-muted/30">
          <div className="border-b border-border/60 bg-muted/50 px-4 py-2">
            <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              {ROLLOUT_COPY.confirmStep.rolloutPlan}
            </span>
          </div>
          <RolloutSummaryRow label={ROLLOUT_COPY.confirmStep.target}>
            {TARGET_TYPE_OPTIONS.find((o) => o.value === watchedTargetType)?.label ?? watchedTargetType}
            {watchedTargetType === RolloutTargetType.Partners && watchedTargetPartnerIds.length > 0 && (
              <span className="ml-1 text-muted-foreground">
                {ROLLOUT_COPY.confirmStep.partnerCount(watchedTargetPartnerIds.length)}
              </span>
            )}
            {watchedTargetType === RolloutTargetType.Devices && watchedTargetDeviceIds.length > 0 && (
              <span className="ml-1 text-muted-foreground">
                {ROLLOUT_COPY.confirmStep.deviceCount(watchedTargetDeviceIds.length)}
              </span>
            )}
          </RolloutSummaryRow>
          <RolloutSummaryRow label={ROLLOUT_COPY.confirmStep.timing}>
            {values.scheduleType === RolloutScheduleType.Immediate
              ? ROLLOUT_COPY.confirmStep.immediate
              : values.scheduledAt
                ? formatDateTime(values.scheduledAt)
                : '—'}
          </RolloutSummaryRow>
          {values.percentage && (
            <RolloutSummaryRow label={ROLLOUT_COPY.confirmStep.gradual}>
              %{values.percentage}
            </RolloutSummaryRow>
          )}
          {values.failureThresholdPercent && (
            <RolloutSummaryRow label={ROLLOUT_COPY.confirmStep.threshold}>
              %{values.failureThresholdPercent}
            </RolloutSummaryRow>
          )}
          <RolloutSummaryRow label={ROLLOUT_COPY.confirmStep.rollback}>
            {rollbackFirmware ? (
              <span className="font-mono">v{rollbackFirmware.version}</span>
            ) : (
              ROLLOUT_COPY.confirmStep.rollbackPrevious
            )}
          </RolloutSummaryRow>
        </div>
      </div>

      {lastResult && (
        <div className="rounded-lg border border-success/30 bg-success/10 p-3">
          <p className="text-sm font-medium text-success">{ROLLOUT_COPY.confirmStep.successTitle}</p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {ROLLOUT_COPY.confirmStep.successDetail(
              lastResult.targeted,
              lastResult.eligible,
              lastResult.selected,
              lastResult.skipped,
            )}
          </p>
        </div>
      )}
    </div>
  );
}
