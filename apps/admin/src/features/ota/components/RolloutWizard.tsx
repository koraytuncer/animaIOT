import { useState, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { tr } from 'date-fns/locale/tr';
import {
  Button,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Badge,
  cn,
  Checkbox,
  ConfirmDialog,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  DatePicker,
  toApiDate,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Command,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
} from '@repo/ui';
import {
  Rocket,
  Target,
  Calendar,
  CheckCircle2,
  ChevronRight,
  ChevronLeft,
  ChevronsUpDown,
  Package,
  Building2,
  Cpu,
  Globe,
  AlertCircle,
  Search,
  X,
} from 'lucide-react';
import type { FirmwareVersion } from '@/features/firmware/types/firmwareTypes';
import type { FirmwareRolloutInput, RolloutTargetType } from '@/features/firmware/schemas/firmwareSchema';
import { firmwareRolloutSchema } from '@/features/firmware/schemas/firmwareSchema';
import { usePartners } from '@/features/partners/hooks/usePartners';
import { useDevices } from '@/features/devices/hooks/useDevices';
import type { AdminDevice } from '@/features/devices/types/deviceTypes';
import { usePermission } from '@/hooks/usePermission';

function getDevicePartnerId(device: AdminDevice): string | null {
  if (!device.assignedToPartnerId) return null;
  return typeof device.assignedToPartnerId === 'object'
    ? device.assignedToPartnerId._id
    : device.assignedToPartnerId;
}

/**
 * Cihazin efektif OTA politikasi OTA-acik mi? (profil override'i dahil).
 * Backend rollout'ta yalnizca OTA politikali cihazlar hedeflenir — Manuel cihazlar elenir.
 */
function isDeviceOtaEligible(device: AdminDevice): boolean {
  const policy = device.configSource === 'profile'
    ? device.configProfileId?.updatePolicy
    : device.updatePolicy;
  return policy === 'ota';
}

interface RolloutWizardProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  firmwares: FirmwareVersion[];
  defaultFirmwareId?: string;
  loading?: boolean;
  onSubmit: (input: FirmwareRolloutInput) => void;
  lastResult?: { targeted: number; eligible: number; skipped: number } | null;
}

const STEPS = [
  { id: 1, label: 'Firmware', icon: Package },
  { id: 2, label: 'Hedef', icon: Target },
  { id: 3, label: 'Zamanlama', icon: Calendar },
  { id: 4, label: 'Onay', icon: CheckCircle2 },
];

const TARGET_TYPE_OPTIONS: { value: RolloutTargetType; label: string; icon: React.ElementType; description: string }[] = [
  { value: 'all', label: 'Tüm Cihazlar', icon: Globe, description: 'Seçili firmware ile uyumlu tüm OTA-aktif cihazlar' },
  { value: 'partners', label: 'Partnerya Göre', icon: Building2, description: 'Belirli partnerlara ait cihazlar' },
  { value: 'devices', label: 'Belirli Cihazlar', icon: Cpu, description: 'Tek tek seçilen cihazlar' },
];

const CHANNEL_LABELS: Record<string, string> = {
  stable: 'Stable (Kararlı)',
  beta: 'Beta',
  dev: 'Dev (Geliştirici)',
};

function StepIndicator({ currentStep }: { currentStep: number }) {
  return (
    <div className="flex items-center justify-center gap-0 px-6 pb-4 pt-2 md:hidden">
      {STEPS.map((step, idx) => {
        const Icon = step.icon;
        const isActive = step.id === currentStep;
        const isDone = step.id < currentStep;
        return (
          <div key={step.id} className="flex items-center">
            <div className={cn(
              'flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-all',
              isActive && 'bg-primary text-primary-foreground',
              isDone && 'bg-primary/15 text-primary',
              !isActive && !isDone && 'text-muted-foreground',
            )}>
              <Icon className="size-3.5" />
              <span>{step.label}</span>
            </div>
            {idx < STEPS.length - 1 && (
              <ChevronRight className="mx-1 size-3.5 text-muted-foreground/40" />
            )}
          </div>
        );
      })}
    </div>
  );
}

const STEP_DESCRIPTIONS: Record<number, string> = {
  1: 'Dağıtılacak sürümü seçin',
  2: 'Kimler güncellenecek?',
  3: 'Ne zaman başlasın?',
  4: 'Gözden geçir ve başlat',
};

function SidebarStepIndicator({ currentStep }: { currentStep: number }) {
  return (
    <div className="flex flex-col gap-1">
      {STEPS.map((step, idx) => {
        const Icon = step.icon;
        const isActive = step.id === currentStep;
        const isDone = step.id < currentStep;
        return (
          <div key={step.id} className="flex gap-3">
            <div className="flex flex-col items-center">
              <div className={cn(
                'flex size-8 shrink-0 items-center justify-center rounded-full border-2 text-xs font-semibold transition-all',
                isActive && 'border-primary bg-primary text-primary-foreground',
                isDone && 'border-primary bg-primary/15 text-primary',
                !isActive && !isDone && 'border-border text-muted-foreground',
              )}>
                {isDone ? <CheckCircle2 className="size-4" /> : <Icon className="size-4" />}
              </div>
              {idx < STEPS.length - 1 && (
                <div className={cn('mt-1 w-0.5 flex-1 rounded-full', isDone ? 'bg-primary/40' : 'bg-border')} style={{ minHeight: 28 }} />
              )}
            </div>
            <div className="pb-7">
              <p className={cn('text-sm font-medium leading-tight', (isActive || isDone) ? 'text-foreground' : 'text-muted-foreground')}>
                {step.label}
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">{STEP_DESCRIPTIONS[step.id]}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function FirmwareCard({ fw, selected, onSelect }: {
  fw: FirmwareVersion;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={cn(
        'w-full rounded-xl border p-4 text-left transition-all hover:bg-accent',
        selected ? 'border-primary bg-primary/5 ring-1 ring-primary' : 'border-border',
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-mono font-semibold text-sm">{fw.version}</span>
            <Badge variant="outline" className="text-[10px] px-1.5 py-0">
              {CHANNEL_LABELS[fw.channel] ?? fw.channel}
            </Badge>
          </div>
          <p className="mt-0.5 text-xs text-muted-foreground">{fw.hardwareType}</p>
          {fw.releaseNote && (
            <p className="mt-1.5 text-xs text-muted-foreground/80 line-clamp-2">{fw.releaseNote}</p>
          )}
        </div>
        <div className={cn(
          'mt-0.5 size-4 shrink-0 rounded-full border-2 transition-all',
          selected ? 'border-primary bg-primary' : 'border-muted-foreground/40',
        )} />
      </div>
    </button>
  );
}

interface PartnerOption {
  _id: string;
  name: string;
}

function PartnerMultiSelect({
  partners,
  selectedIds,
  onToggle,
  getDeviceLabel,
}: {
  partners: PartnerOption[];
  selectedIds: string[];
  onToggle: (id: string) => void;
  getDeviceLabel: (partnerId: string) => string;
}) {
  const [open, setOpen] = useState(false);
  const selectedPartners = partners.filter(f => selectedIds.includes(f._id));

  return (
    <div className="space-y-2">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            type="button"
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className="w-full justify-between font-normal"
          >
            <span className="text-muted-foreground">
              {selectedIds.length > 0 ? `${selectedIds.length} partner seçili` : 'Partner ara ve seç...'}
            </span>
            <ChevronsUpDown className="size-4 shrink-0 text-muted-foreground" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-(--radix-popover-trigger-width) p-0" align="start">
          <Command>
            <CommandInput placeholder="Partner ara..." />
            <CommandList>
              <CommandEmpty>Partner bulunamadı.</CommandEmpty>
              <CommandGroup>
                {partners.map(f => {
                  const isChecked = selectedIds.includes(f._id);
                  return (
                    <CommandItem
                      key={f._id}
                      value={f.name}
                      onSelect={() => onToggle(f._id)}
                    >
                      <Checkbox checked={isChecked} className="pointer-events-none" />
                      <span className="min-w-0 flex-1 truncate">{f.name}</span>
                      <span className="shrink-0 text-xs text-muted-foreground">{getDeviceLabel(f._id)}</span>
                    </CommandItem>
                  );
                })}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>

      {selectedPartners.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {selectedPartners.map(f => (
            <Badge key={f._id} variant="secondary" className="gap-1 py-1 pr-1 font-normal">
              {f.name}
              <button
                type="button"
                onClick={() => onToggle(f._id)}
                className="rounded-full p-0.5 hover:bg-muted-foreground/20"
              >
                <X className="size-3" />
              </button>
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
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
      targetType: 'all',
      scheduleType: 'immediate',
      targetPartnerIds: [],
      targetDeviceIds: [],
    },
  });

  const watchedFirmwareId = form.watch('firmwareId');
  const watchedTargetType = form.watch('targetType');
  const watchedScheduleType = form.watch('scheduleType');
  const watchedTargetPartnerIds = form.watch('targetPartnerIds') ?? [];
  const watchedTargetDeviceIds = form.watch('targetDeviceIds') ?? [];

  const selectedFirmware = firmwares.find(f => f._id === watchedFirmwareId);

  function handleClose() {
    form.reset();
    setStep(1);
    onOpenChange(false);
  }

  function handleNext() {
    if (step === 1 && !watchedFirmwareId) {
      form.setError('firmwareId', { message: 'Firmware seçimi zorunlu' });
      return;
    }
    if (step === 2) {
      if (watchedTargetType === 'partners') {
        if (watchedTargetPartnerIds.length === 0) {
          form.setError('targetPartnerIds', { message: 'En az bir partner seçilmeli' });
          return;
        }
        if (watchedTargetDeviceIds.length === 0) {
          form.setError('targetDeviceIds', { message: 'Seçili partner(lar)ın en az bir cihazı seçili olmalı' });
          return;
        }
      }
      if (watchedTargetType === 'devices' && watchedTargetDeviceIds.length === 0) {
        form.setError('targetDeviceIds', { message: 'En az bir cihaz seçilmeli' });
        return;
      }
    }
    setStep(s => Math.min(s + 1, 4));
  }

  function handleBack() {
    setStep(s => Math.max(s - 1, 1));
  }

  function handleFinalSubmit() {
    setConfirmOpen(true);
  }

  function handleConfirmedSubmit() {
    setConfirmOpen(false);
    const values = form.getValues();
    // "Partnerya Göre" modunda hedef, kullanıcının partner listesinden tek tek
    // seçip/kaldırdığı cihazlardır — backend'e somut cihaz listesiyle gönderilir.
    if (values.targetType === 'partners') {
      onSubmit({ ...values, targetType: 'devices', targetDeviceIds: values.targetDeviceIds ?? [] });
    } else {
      onSubmit(values);
    }
  }

  function togglePartnerId(id: string) {
    const current = watchedTargetPartnerIds;
    const next = current.includes(id) ? current.filter(x => x !== id) : [...current, id];
    form.setValue('targetPartnerIds', next);

    // Partner seçimi değiştiğinde cihaz seçimini otomatik senkronize et:
    // partner eklenince cihazları varsayılan olarak seçili gelir, kaldırılınca
    // yalnızca o partnerya ait cihazlar listeden çıkar (kullanıcının diğer
    // partnerlardaki manuel seçimleri korunur).
    const partnerDeviceIds = compatibleDevices.filter(d => getDevicePartnerId(d) === id).map(d => d._id);
    const currentDeviceIds = form.getValues('targetDeviceIds') ?? [];
    if (next.includes(id)) {
      form.setValue('targetDeviceIds', Array.from(new Set([...currentDeviceIds, ...partnerDeviceIds])));
    } else {
      form.setValue('targetDeviceIds', currentDeviceIds.filter(did => !partnerDeviceIds.includes(did)));
    }
  }


  const compatibleDevices = selectedFirmware
    ? devices.filter(d => {
        const deviceHw = d.hardwareType;
        if (!deviceHw) return true;
        if (selectedFirmware.supportedHardware?.length) {
          return selectedFirmware.supportedHardware.includes(deviceHw);
        }
        return selectedFirmware.hardwareType === deviceHw;
      })
    : devices;

  const partnerTargetDevices = useMemo(
    () => compatibleDevices.filter(d => {
      const partnerId = getDevicePartnerId(d);
      return partnerId ? watchedTargetPartnerIds.includes(partnerId) : false;
    }),
    [compatibleDevices, watchedTargetPartnerIds],
  );

  // Donanim-uyumlu ama OTA politikasi kapali (Manuel) cihazlar — bunlara guncelleme gitmez
  const otaDisabledCount = useMemo(
    () => compatibleDevices.filter(d => !isDeviceOtaEligible(d)).length,
    [compatibleDevices],
  );

  const partnerTargetDevicesTotal = useMemo(
    () => devices.filter(d => {
      const partnerId = getDevicePartnerId(d);
      return partnerId ? watchedTargetPartnerIds.includes(partnerId) : false;
    }).length,
    [devices, watchedTargetPartnerIds],
  );

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-5xl! w-[95vw] md:w-full flex flex-col gap-0 p-0 overflow-hidden h-[85vh]">
        <DialogHeader className="border-b border-border/60 px-6 py-4">
          <DialogTitle className="flex items-center gap-2 text-lg">
            <Rocket className="size-5 text-primary" />
            Yeni OTA Güncellemesi Başlat
          </DialogTitle>
          <DialogDescription>
            Firmware seçin, hedef cihazları belirleyin ve dağıtımı planlayın.
          </DialogDescription>
        </DialogHeader>

        <StepIndicator currentStep={step} />

        <div className="flex min-h-0 flex-1">
          {/* Sol panel — adım listesi (masaüstü) */}
          <aside className="hidden w-56 shrink-0 border-r border-border/60 bg-muted/20 p-5 md:block">
            <SidebarStepIndicator currentStep={step} />
          </aside>

          <Form {...form}>
            <div className="flex min-w-0 flex-1 flex-col">
              <div className="flex-1 overflow-y-auto p-6">

            {/* STEP 1 — Firmware Seç */}
            {step === 1 && (
              <div className="space-y-3">
                <p className="text-sm text-muted-foreground">Dağıtmak istediğiniz firmware sürümünü seçin.</p>
                {firmwares.length === 0 ? (
                  <div className="flex items-center gap-2 rounded-lg border border-dashed p-6 text-muted-foreground">
                    <AlertCircle className="size-4" />
                    <span className="text-sm">Henüz yüklenmiş firmware yok.</span>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {firmwares.map(fw => (
                      <FirmwareCard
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
            )}

            {/* STEP 2 — Hedef Seç */}
            {step === 2 && (
              <div className="space-y-4">
                <p className="text-sm text-muted-foreground">Bu firmware'in kimlere gönderileceğini belirleyin.</p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {TARGET_TYPE_OPTIONS.map(opt => {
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
                        <div className={cn(
                          'flex size-9 items-center justify-center rounded-lg',
                          isSelected ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground',
                        )}>
                          <Icon className="size-4.5" />
                        </div>
                        <div>
                          <span className={cn('text-sm font-semibold', isSelected && 'text-primary')}>{opt.label}</span>
                          <p className="mt-0.5 text-xs text-muted-foreground">{opt.description}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* OTA politikasi kapali cihaz uyarisi — bunlar backend'de elenir */}
                {otaDisabledCount > 0 && (
                  <div className="flex items-start gap-2 rounded-lg border border-warning/30 bg-warning/10 p-3">
                    <AlertCircle className="mt-0.5 size-4 shrink-0 text-warning" />
                    <p className="text-sm">
                      <span className="font-medium text-warning">{otaDisabledCount} cihazın güncelleme politikası OTA değil.</span>{' '}
                      <span className="text-muted-foreground">
                        Bu cihazlara güncelleme gönderilmez (Manuel politika). Cihaz konfigürasyonundan
                        veya bir profilden bu cihazları OTA politikasına alın.
                      </span>
                    </p>
                  </div>
                )}

                {/* Tüm Cihazlar seçili iken etkilenecek cihazlar listesi */}
                {watchedTargetType === 'all' && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                        Etkilenecek Uyumlu Cihazlar
                      </p>
                      <Badge variant="outline" className="text-xs bg-primary/5 text-primary border-primary/20">
                        {compatibleDevices.length} Cihaz
                      </Badge>
                    </div>
                    <DeviceSelectionTable
                      devices={compatibleDevices}
                      readOnly={true}
                    />
                  </div>
                )}

                {/* Partner seçimi */}
                {watchedTargetType === 'partners' && (
                  <div className="space-y-3">
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Partner Seç</p>
                    <PartnerMultiSelect
                      partners={partners}
                      selectedIds={watchedTargetPartnerIds}
                      onToggle={togglePartnerId}
                      getDeviceLabel={(partnerId) => {
                        const partnerTotalCount = devices.filter(d => getDevicePartnerId(d) === partnerId).length;
                        const partnerCompatibleCount = compatibleDevices.filter(d => getDevicePartnerId(d) === partnerId).length;
                        if (partnerTotalCount === 0) return '0 cihaz';
                        if (partnerCompatibleCount === partnerTotalCount) return `${partnerTotalCount} cihaz`;
                        return `${partnerCompatibleCount}/${partnerTotalCount} uyumlu`;
                      }}
                    />
                    {form.formState.errors.targetPartnerIds && (
                      <p className="text-sm text-destructive">{form.formState.errors.targetPartnerIds.message}</p>
                    )}

                    {watchedTargetPartnerIds.length > 0 && (
                      <div className="space-y-2 pt-1">
                        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                          Etkilenecek Cihazlar — istemediğinizi kaldırabilirsiniz
                        </p>
                        {form.formState.errors.targetDeviceIds && (
                          <p className="text-sm text-destructive">{form.formState.errors.targetDeviceIds.message}</p>
                        )}
                        {partnerTargetDevices.length === 0 ? (
                          <div className="flex items-center gap-2 rounded-lg border border-dashed p-4 text-muted-foreground">
                            <AlertCircle className="size-4 shrink-0" />
                            <span className="text-sm">
                              {partnerTargetDevicesTotal === 0
                                ? 'Seçilen partner(lar)a atanmış cihaz bulunmuyor.'
                                : `Seçilen partner(lar)ın ${partnerTargetDevicesTotal} cihazı var ancak hiçbiri bu firmware'in donanım tipiyle uyumlu değil.`}
                            </span>
                          </div>
                        ) : (
                          <DeviceSelectionTable
                            devices={partnerTargetDevices}
                            selectedIds={watchedTargetDeviceIds}
                            onSelectionChange={(ids) => form.setValue('targetDeviceIds', ids)}
                          />
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* Cihaz seçimi */}
                {watchedTargetType === 'devices' && (
                  <div className="space-y-2">
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Cihaz Seç</p>
                    <DeviceSelectionTable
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
            )}

            {/* STEP 3 — Zamanlama & Seçenekler */}
            {step === 3 && (
              <div className="space-y-4">
                <p className="text-sm text-muted-foreground">Dağıtım zamanlaması ve ek seçenekleri belirleyin.</p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Zamanlama */}
                  <div className="space-y-3">
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Zamanlama</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {[
                        { value: 'immediate', label: 'Hemen Başlat', desc: 'Rollout anında başlar' },
                        { value: 'scheduled', label: 'İleri Tarih', desc: 'Belirtilen zamanda başlar' },
                      ].map(opt => (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => form.setValue('scheduleType', opt.value as 'immediate' | 'scheduled')}
                          className={cn(
                            'flex flex-col items-start gap-1 rounded-xl border p-3.5 text-left transition-all hover:bg-accent',
                            watchedScheduleType === opt.value ? 'border-primary bg-primary/5 ring-1 ring-primary' : 'border-border',
                          )}
                        >
                          <span className={cn('text-sm font-medium', watchedScheduleType === opt.value && 'text-primary')}>
                            {opt.label}
                          </span>
                          <p className="text-xs text-muted-foreground">{opt.desc}</p>
                        </button>
                      ))}
                    </div>

                    {watchedScheduleType === 'scheduled' && (
                      <div className="pt-1">
                        <FormField
                          control={form.control}
                          name="scheduledAt"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Başlangıç Zamanı</FormLabel>
                              <FormControl>
                                <div className="flex gap-2">
                                  <div className="flex-1">
                                    <DatePicker
                                      value={field.value ? field.value.split('T')[0] : ''}
                                      onChange={(dateStr) => {
                                        const timeStr = field.value && field.value.includes('T') ? field.value.split('T')[1] : '12:00';
                                        field.onChange(dateStr ? `${dateStr}T${timeStr}` : '');
                                      }}
                                      locale={tr}
                                    />
                                  </div>
                                  <div className="w-28">
                                    <Input
                                      type="time"
                                      className="h-11"
                                      value={field.value && field.value.includes('T') ? field.value.split('T')[1].substring(0, 5) : '12:00'}
                                      onChange={(e) => {
                                        const dateStr = field.value ? field.value.split('T')[0] : toApiDate(new Date());
                                        const timeStr = e.target.value || '12:00';
                                        field.onChange(`${dateStr}T${timeStr}`);
                                      }}
                                    />
                                  </div>
                                </div>
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                    )}
                  </div>

                  {/* Ek Seçenekler */}
                  <div className="space-y-4">
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Ek Seçenekler</p>
                    <FormField
                      control={form.control}
                      name="percentage"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Kademeli Dağıtım % (opsiyonel)</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              min={1}
                              max={100}
                              placeholder="100 (tümü)"
                              {...field}
                              value={field.value ?? ''}
                              onChange={e => field.onChange(e.target.value ? Number(e.target.value) : undefined)}
                            />
                          </FormControl>
                          <FormMessage />
                          <p className="text-[11px] text-muted-foreground">Hedef cihazların yüzde kaçına bu sürüm gönderilsin?</p>
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="rollbackFirmwareId"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Rollback Sürümü (opsiyonel)</FormLabel>
                          <Select value={field.value ?? ''} onValueChange={v => field.onChange(v || undefined)}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Rollback seçilmedi" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="">Rollback yok</SelectItem>
                              {firmwares.filter(f => f._id !== watchedFirmwareId).map(f => (
                                <SelectItem key={f._id} value={f._id}>
                                  v{f.version} ({f.hardwareType})
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <p className="text-[11px] text-muted-foreground">Hata durumunda hangi sürüme dönülsün?</p>
                        </FormItem>
                      )}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* STEP 4 — Özet & Onay */}
            {step === 4 && (
              <div className="space-y-4">
                <p className="text-sm text-muted-foreground">Aşağıdaki ayarları onaylayarak dağıtımı başlatın.</p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="rounded-xl border bg-muted/30 divide-y divide-border/60 overflow-hidden">
                    <div className="px-4 py-2 bg-muted/50 border-b border-border/60">
                      <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Yazılım Detayları</span>
                    </div>
                    <SummaryRow label="Firmware">
                      <span className="font-mono font-semibold">v{selectedFirmware?.version}</span>
                      {selectedFirmware && (
                        <Badge variant="outline" className="ml-2 text-[10px]">{selectedFirmware.channel}</Badge>
                      )}
                    </SummaryRow>
                    <SummaryRow label="Donanım Tipi">
                      {selectedFirmware?.hardwareType ?? '—'}
                    </SummaryRow>
                    {form.getValues('rollbackFirmwareId') && (
                      <SummaryRow label="Rollback">
                        {firmwares.find(f => f._id === form.getValues('rollbackFirmwareId'))?.version ?? '—'}
                      </SummaryRow>
                    )}
                  </div>

                  <div className="rounded-xl border bg-muted/30 divide-y divide-border/60 overflow-hidden">
                    <div className="px-4 py-2 bg-muted/50 border-b border-border/60">
                      <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Dağıtım Planı</span>
                    </div>
                    <SummaryRow label="Hedef">
                      {TARGET_TYPE_OPTIONS.find(o => o.value === watchedTargetType)?.label ?? watchedTargetType}
                      {watchedTargetType === 'partners' && watchedTargetPartnerIds.length > 0 && (
                        <span className="ml-1 text-muted-foreground">({watchedTargetPartnerIds.length} partner)</span>
                      )}
                      {watchedTargetType === 'devices' && watchedTargetDeviceIds.length > 0 && (
                        <span className="ml-1 text-muted-foreground">({watchedTargetDeviceIds.length} cihaz)</span>
                      )}
                    </SummaryRow>
                    <SummaryRow label="Zamanlama">
                      {form.getValues('scheduleType') === 'immediate'
                        ? 'Hemen'
                        : form.getValues('scheduledAt') ?? '—'}
                    </SummaryRow>
                    {form.getValues('percentage') && (
                      <SummaryRow label="Kademeli Dağıtım">%{form.getValues('percentage')}</SummaryRow>
                    )}
                  </div>
                </div>

                {lastResult && (
                  <div className="rounded-lg border border-success/30 bg-success/10 p-3">
                    <p className="text-sm font-medium text-success">✓ Rollout oluşturuldu</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {lastResult.targeted} hedef, {lastResult.eligible} uyumlu, {lastResult.skipped} atlandı
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between border-t border-border/60 px-6 py-4">
            <Button type="button" variant="ghost" onClick={step === 1 ? handleClose : handleBack}>
              {step === 1 ? 'İptal' : (
                <><ChevronLeft className="size-4 mr-1" /> Geri</>
              )}
            </Button>
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">{step} / {STEPS.length}</span>
              {step < 4 ? (
                <Button type="button" onClick={handleNext} disabled={step === 1 && !watchedFirmwareId}>
                  İleri <ChevronRight className="size-4 ml-1" />
                </Button>
              ) : (
                <Button
                  type="button"
                  onClick={handleFinalSubmit}
                  loading={loading}
                  disabled={!canManage}
                  title={!canManage ? 'Bu işlem için yetkiniz yok' : undefined}
                  className="min-w-28"
                >
                  <Rocket className="size-4 mr-1" />
                  Dağıtımı Başlat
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
        title="OTA dağıtımını başlat"
        description="Seçilen hedeflere firmware dağıtımı başlatılacak. Bu işlem geri alınamaz."
        confirmLabel="Dağıtımı Başlat"
        destructive
        onConfirm={handleConfirmedSubmit}
      />
    </Dialog>
  );
}

function SummaryRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between px-4 py-2.5">
      <span className="text-xs text-muted-foreground">{label}</span>
      <div className="flex items-center text-sm font-medium">{children}</div>
    </div>
  );
}

interface DeviceSelectionTableProps {
  devices: AdminDevice[];
  selectedIds?: string[];
  onSelectionChange?: (ids: string[]) => void;
  readOnly?: boolean;
}

function DeviceSelectionTable({
  devices,
  selectedIds = [],
  onSelectionChange,
  readOnly = false,
}: DeviceSelectionTableProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Filter devices based on search term
  const filtered = useMemo(() => {
    return devices.filter(d => 
      d.deviceCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (d.hardwareType && d.hardwareType.toLowerCase().includes(searchTerm.toLowerCase()))
    );
  }, [devices, searchTerm]);

  // Paginate filtered devices
  const paginated = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filtered.slice(start, start + itemsPerPage);
  }, [filtered, currentPage]);

  const totalPages = Math.ceil(filtered.length / itemsPerPage);

  const allPageSelected = useMemo(() => {
    if (paginated.length === 0) return false;
    return paginated.every(d => selectedIds.includes(d._id));
  }, [paginated, selectedIds]);

  const somePageSelected = useMemo(() => {
    return paginated.some(d => selectedIds.includes(d._id)) && !allPageSelected;
  }, [paginated, selectedIds, allPageSelected]);

  function handleSelectAll(checked: boolean) {
    if (!onSelectionChange) return;
    const paginatedIds = paginated.map(d => d._id);
    if (checked) {
      const newSelection = Array.from(new Set([...selectedIds, ...paginatedIds]));
      onSelectionChange(newSelection);
    } else {
      const newSelection = selectedIds.filter(id => !paginatedIds.includes(id));
      onSelectionChange(newSelection);
    }
  }

  function handleToggleOne(id: string) {
    if (!onSelectionChange) return;
    if (selectedIds.includes(id)) {
      onSelectionChange(selectedIds.filter(x => x !== id));
    } else {
      onSelectionChange([...selectedIds, id]);
    }
  }

  return (
    <div className="space-y-3 pt-1">
      {/* Search toolbar */}
      <div className="flex items-center gap-2">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Cihaz kodu veya donanım tipi ara..."
            value={searchTerm}
            onChange={e => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
            className="h-9 pl-9 text-sm"
          />
        </div>
        {!readOnly && (
          <div className="text-xs text-muted-foreground ml-auto">
            {selectedIds.length} / {devices.length} cihaz seçili
          </div>
        )}
      </div>

      {/* Table */}
      <div className="rounded-md border bg-card overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/30">
              {!readOnly && (
                <TableHead className="w-10">
                  <Checkbox
                    checked={
                      allPageSelected ? true : somePageSelected ? 'indeterminate' : false
                    }
                    onCheckedChange={(checked) => handleSelectAll(!!checked)}
                  />
                </TableHead>
              )}
              <TableHead className="text-xs font-semibold uppercase tracking-wider">Cihaz Kodu</TableHead>
              <TableHead className="text-xs font-semibold uppercase tracking-wider">Donanım Tipi</TableHead>
              <TableHead className="text-xs font-semibold uppercase tracking-wider">Mevcut Versiyon</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginated.length === 0 ? (
              <TableRow>
                <TableCell colSpan={readOnly ? 3 : 4} className="h-24 text-center text-sm text-muted-foreground">
                  Eşleşen cihaz bulunamadı.
                </TableCell>
              </TableRow>
            ) : (
              paginated.map(d => {
                const isSelected = selectedIds.includes(d._id);
                return (
                  <TableRow
                    key={d._id}
                    className={cn(
                      "transition-colors hover:bg-muted/20",
                      isSelected && "bg-primary/5"
                    )}
                  >
                    {!readOnly && (
                      <TableCell>
                        <Checkbox
                          checked={isSelected}
                          onCheckedChange={() => handleToggleOne(d._id)}
                        />
                      </TableCell>
                    )}
                    <TableCell className="font-mono text-sm font-medium">{d.deviceCode}</TableCell>
                    <TableCell>
                      {d.hardwareType ? (
                        <Badge variant="secondary" className="font-normal text-xs">{d.hardwareType}</Badge>
                      ) : (
                        <span className="text-muted-foreground/60 text-xs">—</span>
                      )}
                    </TableCell>
                    <TableCell className="font-mono text-xs text-muted-foreground">
                      {d.currentFirmwareVersion ? `v${d.currentFirmwareVersion}` : '—'}
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-1">
          <span className="text-xs text-muted-foreground">
            Sayfa {currentPage} / {totalPages} (Toplam {filtered.length} cihaz)
          </span>
          <div className="flex items-center gap-1.5">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(p => Math.max(p - 1, 1))}
              disabled={currentPage === 1}
              className="h-8 px-2"
            >
              <ChevronLeft className="size-4" />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(p => Math.min(p + 1, totalPages))}
              disabled={currentPage === totalPages}
              className="h-8 px-2"
            >
              <ChevronRight className="size-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

