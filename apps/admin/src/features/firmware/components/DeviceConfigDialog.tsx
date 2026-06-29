/**
 * DeviceConfigDialog
 *
 * OTA & Firmware sayfasından açılan toplu cihaz konfigürasyon diyalogu.
 * Sol panel: firma/kod/firmware filtreli cihaz listesi (çoklu seçim)
 * Sağ panel: konfigürasyon formu (sadece doldurulan alanlar gönderilir)
 *
 * Prensipler:
 * - Tek sorumluluk: bu bileşen yalnızca toplu konfig UI'ını yönetir
 * - Bağımlılık enjeksiyonu: hook'lar ve servisler bağımsız
 * - SOLID uyumlu küçük alt bileşenler (FilterBar, DeviceListPanel, ConfigPanel)
 */

import { useConfigProfiles, useCreateConfigProfile } from '@/features/config-profiles/hooks/useConfigProfiles';
import { useBulkUpdateDeviceConfig, useDevices } from '@/features/devices/hooks/useDevices';
import { bulkDeviceConfigSchema, type BulkDeviceConfigInput } from '@/features/devices/schemas/deviceSchema';
import type { AdminDevice, FirmaRef } from '@/features/devices/types/deviceTypes';
import { useFirms } from '@/features/firms/hooks/useFirms';
import {
  DEVICE_PROTOCOL_LABEL,
  DEVICE_TARGET_TYPE_LABEL,
  UPDATE_POLICY_LABEL,
  UPDATE_CHANNEL_LABEL,
} from '@/lib/labels';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  DEVICE_PROTOCOL_VALUES,
  DEVICE_TARGET_TYPE_VALUES,
  DeviceProtocol,
  DeviceTargetType,
  UPDATE_POLICY_VALUES,
  UPDATE_CHANNEL_VALUES,
  CONFIG_APPLY_MODE_VALUES,
  ConfigApplyMode,
} from '@repo/types';
import {
  Badge,
  Button,
  Checkbox,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Separator,
  cn,
} from '@repo/ui';
import { Check, CheckSquare, Cpu, Filter, Search, Settings2, Square } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

// ─── Tipler ───────────────────────────────────────────────────────────────────

type ConfigFormValues = Omit<BulkDeviceConfigInput, 'deviceIds'>;

interface DeviceConfigDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialSelectedIds?: string[];
}

// ─── Yardımcı: Firma adı çözümleme ───────────────────────────────────────────

function resolveFirmName(device: AdminDevice): string {
  if (!device.assignedToFirmId) return '—';
  if (typeof device.assignedToFirmId === 'string') return device.assignedToFirmId;
  return (device.assignedToFirmId as FirmaRef).name ?? '—';
}

function resolveFirmId(device: AdminDevice): string | undefined {
  if (!device.assignedToFirmId) return undefined;
  if (typeof device.assignedToFirmId === 'string') return device.assignedToFirmId;
  return (device.assignedToFirmId as FirmaRef)._id;
}

// ─── Alt bileşen: Filtre Çubuğu ───────────────────────────────────────────────

interface FilterBarProps {
  firms: { _id: string; name: string }[];
  firmFilter: string;
  codeFilter: string;
  firmwareFilter: string;
  onFirmChange: (v: string) => void;
  onCodeChange: (v: string) => void;
  onFirmwareChange: (v: string) => void;
}

function FilterBar({
  firms,
  firmFilter,
  codeFilter,
  firmwareFilter,
  onFirmChange,
  onCodeChange,
  onFirmwareChange,
}: FilterBarProps) {
  return (
    <div className="space-y-2 rounded-md border bg-muted/30 p-3">
      <div className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
        <Filter className="h-3.5 w-3.5" />
        Filtreler
      </div>
      <div className="grid grid-cols-3 gap-2">
        {/* Firma filtresi */}
        <Select value={firmFilter} onValueChange={onFirmChange}>
          <SelectTrigger>
            <SelectValue placeholder="Firma" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tüm Firmalar</SelectItem>
            <SelectItem value="unassigned">Atanmamış</SelectItem>
            {firms.map((f) => (
              <SelectItem key={f._id} value={f._id}>
                {f.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Cihaz kodu arama */}
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Cihaz kodu..."
            value={codeFilter}
            onChange={(e) => onCodeChange(e.target.value)}
            className="pl-9"
          />
        </div>

        {/* Firmware versiyonu arama */}
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Firmware..."
            value={firmwareFilter}
            onChange={(e) => onFirmwareChange(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>
    </div>
  );
}

// ─── Alt bileşen: Cihaz Satırı ─────────────────────────────────────────────────

interface DeviceRowProps {
  device: AdminDevice;
  selected: boolean;
  onToggle: () => void;
  className?: string;
}

function DeviceRow({ device, selected, onToggle, className }: DeviceRowProps) {
  return (
    <div
      role="checkbox"
      aria-checked={selected}
      tabIndex={0}
      onClick={onToggle}
      onKeyDown={(e) => {
        if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault();
          onToggle();
        }
      }}
      className={cn(
        'flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left text-sm transition-colors cursor-pointer select-none outline-none',
        'hover:bg-accent/60 focus-visible:bg-accent/60 focus-visible:ring-1 focus-visible:ring-ring',
        selected && 'bg-primary/8 ring-1 ring-primary/20',
        className
      )}
    >
      {/* Özel Checkbox Görünümü */}
      <div
        className={cn(
          'size-4 shrink-0 rounded-[4px] border border-input shadow-xs transition-colors flex items-center justify-center',
          selected
            ? 'border-primary bg-primary text-primary-foreground'
            : 'bg-background'
        )}
      >
        {selected && <Check className="size-3 h-3 stroke-[3]" />}
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate font-mono text-xs font-semibold">{device.deviceCode}</p>
        <p className="truncate text-[11px] text-muted-foreground">{resolveFirmName(device)}</p>
      </div>
      {device.firmwareVersion && (
        <Badge variant="outline" className="shrink-0 text-[10px] font-normal">
          v{device.firmwareVersion}
        </Badge>
      )}
    </div>
  );
}

// ─── Alt bileşen: Cihaz Liste Paneli ──────────────────────────────────────────

interface DeviceListPanelProps {
  devices: AdminDevice[];
  selectedIds: Set<string>;
  onToggle: (id: string) => void;
  onToggleAll: () => void;
}

function DeviceListPanel({ devices, selectedIds, onToggle, onToggleAll }: DeviceListPanelProps) {
  const allSelected = devices.length > 0 && devices.every((d) => selectedIds.has(d._id));
  const someSelected = devices.some((d) => selectedIds.has(d._id));

  return (
    <div className="flex flex-col gap-2 flex-1 min-h-0">
      {/* Seçim özeti */}
      <div className="flex items-center justify-between shrink-0">
        <span className="text-xs text-muted-foreground">
          {devices.length} cihaz listelendi
        </span>
        <button
          type="button"
          onClick={onToggleAll}
          className="flex items-center gap-1 text-xs font-medium text-primary hover:underline"
        >
          {allSelected ? (
            <><CheckSquare className="h-3.5 w-3.5" /> Seçimi Kaldır</>
          ) : (
            <><Square className="h-3.5 w-3.5" /> Tümünü Seç</>
          )}
        </button>
      </div>

      {/* Liste */}
      <div className="flex-1 overflow-y-auto rounded-md border">
        {devices.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center gap-2 text-muted-foreground">
            <Cpu className="h-8 w-8 opacity-30" />
            <p className="text-sm">Eşleşen cihaz bulunamadı</p>
          </div>
        ) : (
          <div className="divide-y divide-border/50 p-1 space-y-2">
            {devices.map((device) => (
              <DeviceRow
                key={device._id}
                device={device}
                selected={selectedIds.has(device._id)}
                onToggle={() => onToggle(device._id)}
                className="py-2"
              />
            ))}
          </div>
        )}
      </div>

      {/* Seçilen özet */}
      {someSelected && (
        <div className="flex items-center gap-1.5 text-xs font-medium text-primary shrink-0">
          <Check className="h-3.5 w-3.5" />
          {selectedIds.size} cihaz seçili
        </div>
      )}
    </div>
  );
}

// ─── Alt bileşen: Konfigürasyon Formu ─────────────────────────────────────────

interface ConfigPanelProps {
  form: ReturnType<typeof useForm<ConfigFormValues>>;
  disabled?: boolean;
}


function ConfigPanel({ form, disabled }: ConfigPanelProps) {
  const watchProtocol = form.watch('protocol');


  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        {/* Protokol */}
        <FormField
          control={form.control}
          name="protocol"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Protokol</FormLabel>
              <Select value={field.value ?? ''} onValueChange={field.onChange} disabled={disabled}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Seçin" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {DEVICE_PROTOCOL_VALUES.map((v) => (
                    <SelectItem key={v} value={v}>
                      {DEVICE_PROTOCOL_LABEL[v]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormItem>
          )}
        />


        {/* Hedef Tipi */}
        <FormField
          control={form.control}
          name="targetType"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Hedef Tipi</FormLabel>
              <Select value={field.value ?? ''} onValueChange={field.onChange} disabled={disabled}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Seçin" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {DEVICE_TARGET_TYPE_VALUES.map((v) => (
                    <SelectItem key={v} value={v}>
                      {DEVICE_TARGET_TYPE_LABEL[v]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormItem>
          )}
        />
      </div>

      {/* Hedef Endpoint */}
      <FormField
        control={form.control}
        name="targetEndpoint"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Hedef Endpoint</FormLabel>
            <FormControl>
              <Input
                placeholder="https://api.firma.com/telemetry"
                {...field}
                value={field.value ?? ''}
                disabled={disabled}
              />
            </FormControl>
          </FormItem>
        )}
      />

      <div className="grid grid-cols-2 gap-3">
        {/* Gönderim Aralığı */}
        <FormField
          control={form.control}
          name="intervalSec"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Gönderim Aralığı (sn)</FormLabel>
              <FormControl>
                <Input
                  type="number"
                  min={60}
                  placeholder="3600"
                  value={field.value ?? ''}
                  disabled={disabled}
                  onChange={(e) =>
                    field.onChange(
                      e.target.value === '' ? undefined : e.target.valueAsNumber,
                    )
                  }
                />
              </FormControl>
            </FormItem>
          )}
        />

        {/* Güncelleme Politikası */}
        <FormField
          control={form.control}
          name="updatePolicy"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Güncelleme Politikası</FormLabel>
              <Select value={field.value ?? ''} onValueChange={field.onChange} disabled={disabled}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Seçin" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {UPDATE_POLICY_VALUES.map((v) => (
                    <SelectItem key={v} value={v}>
                      {UPDATE_POLICY_LABEL[v]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormItem>
          )}
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <FormField
          control={form.control}
          name="updateChannel"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Güncelleme Kanalı</FormLabel>
              <Select value={field.value ?? ''} onValueChange={field.onChange} disabled={disabled}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Seçin" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {UPDATE_CHANNEL_VALUES.map((v) => (
                    <SelectItem key={v} value={v}>
                      {UPDATE_CHANNEL_LABEL[v]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormItem>
          )}
        />
      </div>

      {/* LoRa ayarları — yalnızca protokol LoRa ise */}
      {watchProtocol === DeviceProtocol.Lora && (
        <>
          <Separator />
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            LoRa Ayarları
          </p>
          <div className="grid grid-cols-3 gap-3">
            <FormField
              control={form.control}
              name="lora.gateway"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Gateway</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="GW-01"
                      {...field}
                      value={field.value ?? ''}
                      disabled={disabled}
                    />
                  </FormControl>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="lora.frequency"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Frekans (MHz)</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      placeholder="868"
                      value={field.value ?? ''}
                      disabled={disabled}
                      onChange={(e) =>
                        field.onChange(
                          e.target.value === '' ? undefined : e.target.valueAsNumber,
                        )
                      }
                    />
                  </FormControl>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="lora.spreadingFactor"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Spreading Factor</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      placeholder="7"
                      value={field.value ?? ''}
                      disabled={disabled}
                      onChange={(e) =>
                        field.onChange(
                          e.target.value === '' ? undefined : e.target.valueAsNumber,
                        )
                      }
                    />
                  </FormControl>
                </FormItem>
              )}
            />
          </div>
        </>
      )}
    </div>
  );
}

// ─── Ana bileşen ──────────────────────────────────────────────────────────────

export function DeviceConfigDialog({ open, onOpenChange, initialSelectedIds }: DeviceConfigDialogProps) {
  const { data: allDevices = [] } = useDevices();
  const { data: firms = [] } = useFirms();
  const { data: profiles = [] } = useConfigProfiles();
  const createProfile = useCreateConfigProfile();
  const bulkUpdate = useBulkUpdateDeviceConfig();

  // ── Filtre state ──
  const [firmFilter, setFirmFilter] = useState<string>('all');
  const [codeFilter, setCodeFilter] = useState('');
  const [firmwareFilter, setFirmwareFilter] = useState('');

  // ── Seçim state ──
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  // ── Profil Seçim state ──
  const [selectedProfileId, setSelectedProfileId] = useState<string>('manual');
  const [applyMode, setApplyMode] = useState<ConfigApplyMode>(ConfigApplyMode.Assign);
  const [showSaveProfileForm, setShowSaveProfileForm] = useState(false);
  const [newProfileName, setNewProfileName] = useState('');
  const [newProfileDesc, setNewProfileDesc] = useState('');

  // ── Config formu ──
  const form = useForm<ConfigFormValues>({
    resolver: zodResolver(bulkDeviceConfigSchema.omit({ deviceIds: true })),
    defaultValues: {},
  });

  const [prevOpen, setPrevOpen] = useState(open);
  const [prevInitialSelectedIds, setPrevInitialSelectedIds] = useState(initialSelectedIds);

  if (open !== prevOpen || initialSelectedIds !== prevInitialSelectedIds) {
    setPrevOpen(open);
    setPrevInitialSelectedIds(initialSelectedIds);
    if (open) {
      setSelectedIds(new Set(initialSelectedIds ?? []));
    }
  }

  // ── Profil seçildiğinde formu doldur ──
  useEffect(() => {
    if (selectedProfileId === 'manual') return;
    const profile = profiles.find((p) => p._id === selectedProfileId);
    if (profile) {
      form.reset({
        protocol: profile.protocol,
        targetType: profile.targetType,
        targetEndpoint: profile.targetEndpoint ?? '',
        intervalSec: profile.intervalSec,
        lora: profile.lora
          ? {
              gateway: profile.lora.gateway ?? '',
              frequency: profile.lora.frequency ?? 868,
              spreadingFactor: profile.lora.spreadingFactor ?? 7,
            }
          : undefined,
        mqtt: profile.mqtt,
        retry: profile.retry,
        timeoutSec: profile.timeoutSec,
      });
    }
  }, [selectedProfileId, profiles, form]);

  // ── Filtreleme ──
  const filteredDevices = useMemo<AdminDevice[]>(() => {
    const list = allDevices.filter((d) => {
      if (firmFilter === 'unassigned' && d.assignedToFirmId) return false;
      if (firmFilter !== 'all' && firmFilter !== 'unassigned') {
        if (resolveFirmId(d) !== firmFilter) return false;
      }
      if (codeFilter && !d.deviceCode.toLowerCase().includes(codeFilter.toLowerCase()))
        return false;
      if (
        firmwareFilter &&
        !(d.currentFirmwareVersion ?? d.firmwareVersion ?? '')
          .toLowerCase()
          .includes(firmwareFilter.toLowerCase())
      )
        return false;
      return true;
    });

    return [...list].sort((a, b) =>
      a.deviceCode.localeCompare(b.deviceCode, undefined, { numeric: true, sensitivity: 'base' })
    );
  }, [allDevices, firmFilter, codeFilter, firmwareFilter]);

  // ── Seçim işlemleri ──
  function toggleDevice(id: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function toggleAll() {
    const allInView = filteredDevices.map((d) => d._id);
    const allSelected = allInView.every((id) => selectedIds.has(id));
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (allSelected) allInView.forEach((id) => next.delete(id));
      else allInView.forEach((id) => next.add(id));
      return next;
    });
  }

  // ── Dialog kapanınca sıfırla ──
  function handleOpenChange(v: boolean) {
    if (!v) {
      setFirmFilter('all');
      setCodeFilter('');
      setFirmwareFilter('');
      setSelectedIds(new Set());
      form.reset({});
      setSelectedProfileId('manual');
      setShowSaveProfileForm(false);
      setNewProfileName('');
      setNewProfileDesc('');
    }
    onOpenChange(v);
  }

  // ── Profil olarak kaydet ──
  function handleSaveAsProfile() {
    if (!newProfileName.trim()) {
      toast.error('Lütfen profil adı girin.');
      return;
    }

    const config = form.getValues();
    if (!config.protocol || !config.targetType || !config.intervalSec) {
      toast.error('Profil kaydetmek için lütfen form alanlarını doldurun.');
      return;
    }

    createProfile.mutate(
      {
        profileName: newProfileName,
        description: newProfileDesc,
        protocol: config.protocol as DeviceProtocol,
        targetType: config.targetType as DeviceTargetType,
        targetEndpoint: config.targetEndpoint,
        intervalSec: config.intervalSec ?? 3600,
        lora: config.lora,
        mqtt: config.mqtt,
        retry: config.retry,
        timeoutSec: config.timeoutSec,
      },
      {
        onSuccess: (newProfile) => {
          toast.success(`"${newProfileName}" profili başarıyla kaydedildi.`);
          setShowSaveProfileForm(false);
          setNewProfileName('');
          setNewProfileDesc('');
          setSelectedProfileId(newProfile._id);
        },
        onError: () => {
          toast.error('Profil kaydedilirken hata oluştu.');
        },
      },
    );
  }

  // ── Uygula ──
  function handleApply(config: ConfigFormValues) {
    if (selectedIds.size === 0) {
      toast.error('En az bir cihaz seçilmeli.');
      return;
    }

    // Sadece undefined olmayan alanları gönder
    const payload: BulkDeviceConfigInput = {
      ...Object.fromEntries(
        Object.entries(config).filter(([, v]) => v !== undefined && v !== ''),
      ),
      deviceIds: Array.from(selectedIds),
      configProfileId: selectedProfileId === 'manual' ? null : selectedProfileId,
      applyMode: selectedProfileId === 'manual' ? undefined : applyMode,
    };

    console.log('Bulk Config Payload:', payload);

    bulkUpdate.mutate(payload, {
      onSuccess: (res) => {
        toast.success(`${res.updated} cihaz başarıyla güncellendi.`);
        handleOpenChange(false);
      },
    });
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-7xl! flex flex-col gap-0 p-0 overflow-hidden h-[85vh]">
        {/* Başlık */}
        <DialogHeader className="border-b px-6 py-4 shrink-0">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-md border bg-muted">
              <Settings2 className="h-4 w-4 text-muted-foreground" />
            </div>
            <div>
              <DialogTitle className="text-base">Cihaz Konfigürasyonu</DialogTitle>
              <DialogDescription className="text-xs">
                Seçili cihazlara aynı konfigürasyon setini toplu uygulayın.
                Yalnızca doldurduğunuz alanlar güncellenir.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleApply)} className="flex flex-col flex-1 min-h-0 overflow-hidden">
            <div className="flex flex-1 divide-x divide-border min-h-0 overflow-hidden">
              {/* ── Sol Panel: Cihaz Seçimi ── */}
              <div className="w-[65%] flex flex-col gap-3 p-5 overflow-hidden">
                <FilterBar
                  firms={firms}
                  firmFilter={firmFilter}
                  codeFilter={codeFilter}
                  firmwareFilter={firmwareFilter}
                  onFirmChange={setFirmFilter}
                  onCodeChange={setCodeFilter}
                  onFirmwareChange={setFirmwareFilter}
                />
                <DeviceListPanel
                  devices={filteredDevices}
                  selectedIds={selectedIds}
                  onToggle={toggleDevice}
                  onToggleAll={toggleAll}
                />
              </div>

              {/* ── Sağ Panel: Konfigürasyon ── */}
              <div className="flex-1 p-5 overflow-y-auto">
                <div className="mb-4">
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1.5 block">
                    Konfigürasyon Profili
                  </label>
                  <Select value={selectedProfileId} onValueChange={setSelectedProfileId}>
                    <SelectTrigger>
                      <SelectValue placeholder="Manuel Değer Girin" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="manual">Manuel (Özel Değerler)</SelectItem>
                      {profiles.map((p) => (
                        <SelectItem key={p._id} value={p._id}>
                          {p.profileName}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  {selectedProfileId !== 'manual' && (
                    <div className="mt-3">
                      <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1.5 block">
                        Uygulama Modu
                      </label>
                      <Select
                        value={applyMode}
                        onValueChange={(v) => setApplyMode(v as ConfigApplyMode)}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {CONFIG_APPLY_MODE_VALUES.map((mode) => (
                            <SelectItem key={mode} value={mode}>
                              {mode === ConfigApplyMode.Assign
                                ? 'Yalnızca profil ata'
                                : 'Profil değerlerini kopyala (snapshot)'}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                </div>

                <div className="mb-3 flex items-center gap-1.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                  <Settings2 className="h-3.5 w-3.5" />
                  Konfigürasyon Detayları
                </div>
                <ConfigPanel
                  form={form}
                  disabled={
                    selectedProfileId !== 'manual' && applyMode === ConfigApplyMode.Assign
                  }
                />

                {selectedProfileId === 'manual' && (
                  <div className="mt-4 pt-4 border-t space-y-3">
                    {!showSaveProfileForm ? (
                      <Button
                        type="button"
                        variant="outline"
                        className="w-full text-xs h-9"
                        onClick={() => setShowSaveProfileForm(true)}
                      >
                        Bu Ayarları Profil Olarak Kaydet
                      </Button>
                    ) : (
                      <div className="space-y-2 rounded-md border p-3 bg-muted/20">
                        <p className="text-xs font-semibold">Yeni Profil Detayları</p>
                        <Input
                          placeholder="Profil Adı"
                          value={newProfileName}
                          onChange={(e) => setNewProfileName(e.target.value)}
                          className="h-8 text-xs bg-background"
                        />
                        <Input
                          placeholder="Açıklama (Opsiyonel)"
                          value={newProfileDesc}
                          onChange={(e) => setNewProfileDesc(e.target.value)}
                          className="h-8 text-xs bg-background"
                        />
                        <div className="flex gap-2 justify-end">
                          <Button
                            type="button"
                            variant="ghost"
                            className="h-7 px-3 text-xs"
                            onClick={() => setShowSaveProfileForm(false)}
                          >
                            Vazgeç
                          </Button>
                          <Button
                            type="button"
                            className="h-7 px-3 text-xs"
                            loading={createProfile.isPending}
                            onClick={handleSaveAsProfile}
                          >
                            Profil Kaydet
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

            </div>

            {/* Footer */}
            <DialogFooter className="border-t bg-muted/30 px-6 py-3 shrink-0">
              <div className="flex w-full items-center justify-between">
                <p className="text-xs text-muted-foreground">
                  {selectedIds.size > 0
                    ? `${selectedIds.size} cihaz seçili — yalnızca doldurduğunuz alanlar güncellenir`
                    : 'Sol panelden cihaz seçin'}
                </p>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => handleOpenChange(false)}
                  >
                    İptal
                  </Button>
                  <Button
                    type="submit"
                    disabled={selectedIds.size === 0}
                    loading={bulkUpdate.isPending}
                  >
                    {selectedIds.size > 0
                      ? `${selectedIds.size} Cihaza Uygula`
                      : 'Uygula'}
                  </Button>
                </div>
              </div>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
