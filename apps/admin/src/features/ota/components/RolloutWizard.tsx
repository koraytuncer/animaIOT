import { useDevices } from '@/features/devices/hooks/useDevices';
import type { FirmwareRolloutInput } from '@/features/firmware/schemas/firmwareSchema';
import { firmwareRolloutSchema } from '@/features/firmware/schemas/firmwareSchema';
import type {
  FirmwareVersion,
  RolloutResultSummary,
} from '@/features/firmware/types/firmwareTypes';
import { usePartners } from '@/features/partners/hooks/usePartners';
import { usePermission } from '@/hooks/usePermission';
import { ROLLOUT_COPY } from '@/lib/adminCopy';
import { zodResolver } from '@hookform/resolvers/zod';
import { RolloutScheduleType, RolloutTargetType } from '@repo/types';
import {
  Button,
  ConfirmDialog,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  Form,
} from '@repo/ui';
import { ChevronLeft, ChevronRight, Rocket } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { RolloutStepConfirm } from './RolloutStepConfirm';
import { RolloutStepFirmware } from './RolloutStepFirmware';
import { RolloutStepSchedule } from './RolloutStepSchedule';
import { RolloutStepTarget } from './RolloutStepTarget';
import { RolloutStepIndicator, RolloutSidebarStepIndicator } from './RolloutStepIndicators';
import { ROLLOUT_STEPS } from './rollout-wizard.constants';
import { getDevicePartnerId, isDeviceOtaEligible } from './rollout-wizard.utils';

interface RolloutWizardProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  firmwares: FirmwareVersion[];
  defaultFirmwareId?: string;
  loading?: boolean;
  onSubmit: (input: FirmwareRolloutInput) => void;
  lastResult?: RolloutResultSummary | null;
}

export function RolloutWizard({
  open,
  onOpenChange,
  firmwares,
  defaultFirmwareId,
  loading,
  onSubmit,
  lastResult,
}: RolloutWizardProps) {
  const [step, setStep] = useState(1);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const { data: partners = [] } = usePartners();
  const { data: devices = [] } = useDevices();
  const { canManage } = usePermission();

  const form = useForm<FirmwareRolloutInput>({
    resolver: zodResolver(firmwareRolloutSchema),
    defaultValues: {
      firmwareId: defaultFirmwareId ?? '',
      targetType: RolloutTargetType.All,
      scheduleType: RolloutScheduleType.Immediate,
      targetPartnerIds: [],
      targetDeviceIds: [],
    },
  });

  // Sihirbaz açılırken sıfırlanır (kapanışta değil): adım başa döner, form varsayılanlara çekilir.
  const [prevOpen, setPrevOpen] = useState(open);
  if (open !== prevOpen) {
    setPrevOpen(open);
    if (open) setStep(1);
  }

  useEffect(() => {
    if (!open) return;
    form.reset({
      firmwareId: defaultFirmwareId ?? '',
      targetType: RolloutTargetType.All,
      scheduleType: RolloutScheduleType.Immediate,
      targetPartnerIds: [],
      targetDeviceIds: [],
    });
  }, [open, defaultFirmwareId, form]);

  const watchedFirmwareId = form.watch('firmwareId');
  const watchedTargetType = form.watch('targetType');
  const watchedTargetPartnerIds = form.watch('targetPartnerIds') ?? [];
  const watchedTargetDeviceIds = form.watch('targetDeviceIds') ?? [];

  const selectedFirmware = firmwares.find((f) => f._id === watchedFirmwareId);

  // Geri dönüş sürümü adayları: dağıtılan sürümden farklı ve en az bir ortak donanımı destekleyen sürümler
  const rollbackOptions = useMemo(() => {
    if (!selectedFirmware) return [];
    const hardwareOf = (f: FirmwareVersion) =>
      f.supportedHardware?.length ? f.supportedHardware : [f.hardwareType];
    const selectedHardware = new Set(hardwareOf(selectedFirmware));
    return firmwares.filter(
      (f) =>
        f._id !== selectedFirmware._id &&
        f.version !== selectedFirmware.version &&
        hardwareOf(f).some((hw) => selectedHardware.has(hw)),
    );
  }, [firmwares, selectedFirmware]);

  const compatibleDevices = selectedFirmware
    ? devices.filter((d) => {
        const deviceHw = d.hardwareType;
        if (!deviceHw) return true;
        if (selectedFirmware.supportedHardware?.length) {
          return selectedFirmware.supportedHardware.includes(deviceHw);
        }
        return selectedFirmware.hardwareType === deviceHw;
      })
    : devices;

  const partnerTargetDevices = useMemo(
    () =>
      compatibleDevices.filter((d) => {
        const partnerId = getDevicePartnerId(d);
        return partnerId ? watchedTargetPartnerIds.includes(partnerId) : false;
      }),
    [compatibleDevices, watchedTargetPartnerIds],
  );

  const otaDisabledCount = useMemo(
    () => compatibleDevices.filter((d) => !isDeviceOtaEligible(d)).length,
    [compatibleDevices],
  );

  const partnerTargetDevicesTotal = useMemo(
    () =>
      devices.filter((d) => {
        const partnerId = getDevicePartnerId(d);
        return partnerId ? watchedTargetPartnerIds.includes(partnerId) : false;
      }).length,
    [devices, watchedTargetPartnerIds],
  );

  function handleClose() {
    onOpenChange(false);
  }

  function handleNext() {
    if (step === 1 && !watchedFirmwareId) {
      form.setError('firmwareId', { message: ROLLOUT_COPY.firmwareStep.required });
      return;
    }
    if (step === 2) {
      if (watchedTargetType === RolloutTargetType.Partners) {
        if (watchedTargetPartnerIds.length === 0) {
          form.setError('targetPartnerIds', {
            message: ROLLOUT_COPY.targetStep.validation.partnerRequired,
          });
          return;
        }
        if (watchedTargetDeviceIds.length === 0) {
          form.setError('targetDeviceIds', {
            message: ROLLOUT_COPY.targetStep.validation.partnerDeviceRequired,
          });
          return;
        }
      }
      if (watchedTargetType === RolloutTargetType.Devices && watchedTargetDeviceIds.length === 0) {
        form.setError('targetDeviceIds', {
          message: ROLLOUT_COPY.targetStep.validation.deviceRequired,
        });
        return;
      }
    }
    setStep((s) => Math.min(s + 1, 4));
  }

  function handleBack() {
    setStep((s) => Math.max(s - 1, 1));
  }

  function togglePartnerId(id: string) {
    const current = watchedTargetPartnerIds;
    const next = current.includes(id) ? current.filter((x) => x !== id) : [...current, id];
    form.setValue('targetPartnerIds', next);

    const partnerDeviceIds = compatibleDevices
      .filter((d) => getDevicePartnerId(d) === id)
      .map((d) => d._id);
    const currentDeviceIds = form.getValues('targetDeviceIds') ?? [];
    if (next.includes(id)) {
      form.setValue('targetDeviceIds', Array.from(new Set([...currentDeviceIds, ...partnerDeviceIds])));
    } else {
      form.setValue(
        'targetDeviceIds',
        currentDeviceIds.filter((did) => !partnerDeviceIds.includes(did)),
      );
    }
  }

  function handleConfirmedSubmit() {
    setConfirmOpen(false);
    const formValues = form.getValues();
    // Firmware sonradan değiştirildiyse artık uyumsuz kalan geri dönüş seçimi gönderilmez
    const values = {
      ...formValues,
      rollbackFirmwareId: rollbackOptions.some((f) => f._id === formValues.rollbackFirmwareId)
        ? formValues.rollbackFirmwareId
        : undefined,
    };
    if (values.targetType === RolloutTargetType.Partners) {
      onSubmit({
        ...values,
        targetType: RolloutTargetType.Devices,
        targetDeviceIds: values.targetDeviceIds ?? [],
      });
    } else {
      onSubmit(values);
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="flex h-[85vh] max-w-5xl! w-[95vw] flex-col gap-0 overflow-hidden p-0 md:w-full">
        <DialogHeader className="border-b border-border/60 px-6 py-4">
          <DialogTitle className="flex items-center gap-2 text-lg">
            <Rocket className="size-5 text-primary" />
            {ROLLOUT_COPY.dialogTitle}
          </DialogTitle>
          <DialogDescription>{ROLLOUT_COPY.dialogDescription}</DialogDescription>
        </DialogHeader>

        <RolloutStepIndicator currentStep={step} />

        <div className="flex min-h-0 flex-1">
          <aside className="hidden w-56 shrink-0 border-r border-border/60 bg-muted/20 p-5 md:block">
            <RolloutSidebarStepIndicator currentStep={step} />
          </aside>

          <Form {...form}>
            <div className="flex min-w-0 flex-1 flex-col">
              <div className="flex-1 overflow-y-auto p-6">
                {step === 1 && <RolloutStepFirmware firmwares={firmwares} />}
                {step === 2 && (
                  <RolloutStepTarget
                    partners={partners}
                    devices={devices}
                    compatibleDevices={compatibleDevices}
                    partnerTargetDevices={partnerTargetDevices}
                    partnerTargetDevicesTotal={partnerTargetDevicesTotal}
                    otaDisabledCount={otaDisabledCount}
                    onTogglePartner={togglePartnerId}
                  />
                )}
                {step === 3 && (
                  <RolloutStepSchedule rollbackOptions={rollbackOptions} />
                )}
                {step === 4 && (
                  <RolloutStepConfirm
                    selectedFirmware={selectedFirmware}
                    rollbackFirmware={rollbackOptions.find(
                      (f) => f._id === form.getValues('rollbackFirmwareId'),
                    )}
                    lastResult={lastResult}
                  />
                )}
              </div>

              <div className="flex items-center justify-between border-t border-border/60 px-6 py-4">
                <Button type="button" variant="ghost" onClick={step === 1 ? handleClose : handleBack}>
                  {step === 1 ? (
                    ROLLOUT_COPY.footer.cancel
                  ) : (
                    <>
                      <ChevronLeft className="mr-1 size-4" /> {ROLLOUT_COPY.footer.back}
                    </>
                  )}
                </Button>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">
                    {step} / {ROLLOUT_STEPS.length}
                  </span>
                  {step < 4 ? (
                    <Button
                      type="button"
                      onClick={handleNext}
                      disabled={step === 1 && !watchedFirmwareId}
                    >
                      {ROLLOUT_COPY.footer.next} <ChevronRight className="ml-1 size-4" />
                    </Button>
                  ) : (
                    <Button
                      type="button"
                      onClick={() => setConfirmOpen(true)}
                      loading={loading}
                      disabled={!canManage}
                      title={!canManage ? ROLLOUT_COPY.footer.noPermission : undefined}
                      className="min-w-28"
                    >
                      <Rocket className="mr-1 size-4" />
                      {ROLLOUT_COPY.footer.start}
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </Form>
        </div>
      </DialogContent>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title={ROLLOUT_COPY.confirmDialog.title}
        description={ROLLOUT_COPY.confirmDialog.description}
        confirmLabel={ROLLOUT_COPY.confirmDialog.confirm}
        destructive
        onConfirm={handleConfirmedSubmit}
      />
    </Dialog>
  );
}
