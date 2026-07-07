import { useDevices } from '@/features/devices/hooks/useDevices';
import type { FirmwareRolloutInput } from '@/features/firmware/schemas/firmwareSchema';
import { firmwareRolloutSchema } from '@/features/firmware/schemas/firmwareSchema';
import type { FirmwareVersion } from '@/features/firmware/types/firmwareTypes';
import { usePartners } from '@/features/partners/hooks/usePartners';
import { usePermission } from '@/hooks/usePermission';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Badge,
  Button,
  ConfirmDialog,
  DatePicker,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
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
  cn,
  toApiDate,
} from '@repo/ui';
import { tr } from 'date-fns/locale/tr';
import { AlertCircle, ChevronLeft, ChevronRight, Rocket } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { RolloutDeviceSelectionTable } from './RolloutDeviceSelectionTable';
import { RolloutFirmwareCard } from './RolloutFirmwareCard';
import { RolloutPartnerMultiSelect } from './RolloutPartnerMultiSelect';
import { RolloutStepIndicator, RolloutSidebarStepIndicator } from './RolloutStepIndicators';
import { RolloutSummaryRow } from './RolloutSummaryRow';
import { ROLLOUT_STEPS, TARGET_TYPE_OPTIONS } from './rollout-wizard.constants';
import { getDevicePartnerId, isDeviceOtaEligible } from './rollout-wizard.utils';

interface RolloutWizardProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  firmwares: FirmwareVersion[];
  defaultFirmwareId?: string;
  loading?: boolean;
  onSubmit: (input: FirmwareRolloutInput) => void;
  lastResult?: { targeted: number; eligible: number; skipped: number } | null;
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

        <RolloutStepIndicator currentStep={step} />

        <div className="flex min-h-0 flex-1">
          {/* Sol panel — adım listesi (masaüstü) */}
          <aside className="hidden w-56 shrink-0 border-r border-border/60 bg-muted/20 p-5 md:block">
            <RolloutSidebarStepIndicator currentStep={step} />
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
                    <RolloutDeviceSelectionTable
                      devices={compatibleDevices}
                      readOnly={true}
                    />
                  </div>
                )}

                {/* Partner seçimi */}
                {watchedTargetType === 'partners' && (
                  <div className="space-y-3">
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Partner Seç</p>
                    <RolloutPartnerMultiSelect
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

                {/* Cihaz seçimi */}
                {watchedTargetType === 'devices' && (
                  <div className="space-y-2">
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Cihaz Seç</p>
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
                                      className="h-10"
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
                    <RolloutSummaryRow label="Firmware">
                      <span className="font-mono font-semibold">v{selectedFirmware?.version}</span>
                      {selectedFirmware && (
                        <Badge variant="outline" className="ml-2 text-[10px]">{selectedFirmware.channel}</Badge>
                      )}
                    </RolloutSummaryRow>
                    <RolloutSummaryRow label="Donanım Tipi">
                      {selectedFirmware?.hardwareType ?? '—'}
                    </RolloutSummaryRow>
                    {form.getValues('rollbackFirmwareId') && (
                      <RolloutSummaryRow label="Rollback">
                        {firmwares.find(f => f._id === form.getValues('rollbackFirmwareId'))?.version ?? '—'}
                      </RolloutSummaryRow>
                    )}
                  </div>

                  <div className="rounded-xl border bg-muted/30 divide-y divide-border/60 overflow-hidden">
                    <div className="px-4 py-2 bg-muted/50 border-b border-border/60">
                      <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Dağıtım Planı</span>
                    </div>
                    <RolloutSummaryRow label="Hedef">
                      {TARGET_TYPE_OPTIONS.find(o => o.value === watchedTargetType)?.label ?? watchedTargetType}
                      {watchedTargetType === 'partners' && watchedTargetPartnerIds.length > 0 && (
                        <span className="ml-1 text-muted-foreground">({watchedTargetPartnerIds.length} partner)</span>
                      )}
                      {watchedTargetType === 'devices' && watchedTargetDeviceIds.length > 0 && (
                        <span className="ml-1 text-muted-foreground">({watchedTargetDeviceIds.length} cihaz)</span>
                      )}
                    </RolloutSummaryRow>
                    <RolloutSummaryRow label="Zamanlama">
                      {form.getValues('scheduleType') === 'immediate'
                        ? 'Hemen'
                        : form.getValues('scheduledAt') ?? '—'}
                    </RolloutSummaryRow>
                    {form.getValues('percentage') && (
                      <RolloutSummaryRow label="Kademeli Dağıtım">%{form.getValues('percentage')}</RolloutSummaryRow>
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
              <span className="text-xs text-muted-foreground">{step} / {ROLLOUT_STEPS.length}</span>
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

