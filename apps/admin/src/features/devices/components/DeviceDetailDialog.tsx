import {
  DEVICE_PROTOCOL_LABEL,
  DEVICE_TARGET_TYPE_LABEL,
  UPDATE_POLICY_LABEL,
  UPDATE_CHANNEL_LABEL,
  CONFIG_SOURCE_LABEL,
} from '@/lib/labels';
import { partnerDetailPath } from '@/routes/paths';
import { DeviceProtocol, isOtaUpdatePolicy } from '@repo/types';
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  Skeleton,
} from '@repo/ui';
import { Building2, Cpu, Globe, Pencil, Radio } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useDeviceDetail } from '../hooks/useDevices';
import type { AdminDevice, DetailSection } from '../types/deviceTypes';
import { DeviceStatusBadge } from './DeviceStatusBadge';

interface DeviceDetailDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  device: AdminDevice | null;
  /** Verilirse footer'da "Düzenle" düğmesi gösterilir */
  onEdit?: (device: AdminDevice) => void;
}

export function DeviceDetailDialog({
  open,
  onOpenChange,
  device,
  onEdit,
}: DeviceDetailDialogProps) {
  const navigate = useNavigate();
  // Atanan hayvan bilgisi yalnızca detay ucundan gelir
  const { data, isLoading } = useDeviceDetail(open && device ? device._id : '');

  const current = data?.device ?? device;
  const animal = data?.animal ?? null;
  const partner = current?.assignedToPartnerId && typeof current.assignedToPartnerId === 'object'
    ? current.assignedToPartnerId
    : null;
  const farm = current?.farmId && typeof current.farmId === 'object' ? current.farmId : null;
  const fwVersion = current?.currentFirmwareVersion ?? current?.firmwareVersion;
  const updatePolicy = current?.configSource === 'profile'
    ? current?.configProfileId?.updatePolicy
    : (current?.updatePolicy ?? current?.firmwareMode);
  const updateChannel = current?.configSource === 'profile'
    ? current?.configProfileId?.updateChannel
    : current?.updateChannel;

  const sections: DetailSection[] = current
    ? [
        {
          title: 'Cihaz & Yazılım',
          icon: Cpu,
          gridCols: 'grid-cols-2 sm:grid-cols-3',
          fields: [
            { label: 'Firmware', value: fwVersion ?? '—' },
            { label: 'Donanım Tipi', value: current.hardwareType ?? '—' },
            {
              label: 'Güncelleme Politikası',
              value: updatePolicy ? UPDATE_POLICY_LABEL[updatePolicy] : '—',
            },
            {
              label: 'Kanal',
              value: updateChannel
                ? UPDATE_CHANNEL_LABEL[updateChannel]
                : 'Stable',
            },
            { label: 'Gönderim Aralığı', value: `${current.intervalSec} sn` },
            {
              label: 'OTA',
              children: updatePolicy && isOtaUpdatePolicy(updatePolicy) ? (
                <span className="inline-flex items-center gap-1 rounded bg-success/10 px-1.5 py-0.5 text-xs font-semibold text-success">
                  <span className="h-1.5 w-1.5 rounded-full bg-success animate-pulse" />
                  Etkin
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded bg-muted px-1.5 py-0.5 text-xs font-semibold text-muted-foreground">
                  <span className="h-1.5 w-1.5 rounded-full bg-muted-foreground" />
                  Pasif
                </span>
              ),
            },
            {
              label: 'Konfigürasyon Profili',
              full: true,
              value: current.configProfileId?.profileName ?? 'Manuel',
            },
            {
              label: 'Config Kaynağı',
              full: true,
              value: current.configSource
                ? CONFIG_SOURCE_LABEL[current.configSource]
                : '—',
            },
          ],
        },
        {
          title: 'Haberleşme & Entegrasyon',
          icon: Globe,
          gridCols: 'grid-cols-2',
          fields: [
            { label: 'Protokol', value: DEVICE_PROTOCOL_LABEL[current.protocol] },
            { label: 'Hedef Tipi', value: DEVICE_TARGET_TYPE_LABEL[current.targetType] },
            {
              label: 'Hedef Endpoint',
              full: true,
              children: (
                <span className="break-all font-mono text-xs text-muted-foreground">
                  {current.targetEndpoint || '—'}
                </span>
              ),
            },
          ],
        },
        ...(current.protocol === DeviceProtocol.Lora
          ? [
              {
                title: 'LoRa Parametreleri',
                icon: Radio,
                iconClass: 'text-info animate-pulse',
                gridCols: 'grid-cols-3',
                fields: [
                  { label: 'LoRa Gateway', value: current.lora?.gateway || '—' },
                  {
                    label: 'Frekans',
                    value: current.lora?.frequency ? `${current.lora.frequency} MHz` : '—',
                  },
                  {
                    label: 'Spreading Factor',
                    value: current.lora?.spreadingFactor?.toString() ?? '—',
                  },
                ],
              },
            ]
          : []),
        {
          title: 'Sahiplik & Atamalar',
          icon: Building2,
          gridCols: 'grid-cols-2',
          fields: [
            {
              label: 'Partner',
              children: partner ? (
                <Button
                  type="button"
                  variant="link"
                  className="h-auto p-0 text-left text-sm font-semibold text-primary underline-offset-4 hover:underline"
                  onClick={() => {
                    onOpenChange(false);
                    navigate(partnerDetailPath(partner._id));
                  }}
                >
                  {partner.name}
                </Button>
              ) : (
                <span className="text-muted-foreground font-normal">Atanmamış</span>
              ),
            },
            {
              label: 'Çiftlik',
              children: farm ? (
                <span className="text-sm font-semibold">{farm.name}</span>
              ) : (
                <span className="text-muted-foreground font-normal">Bağlı değil</span>
              ),
            },
            {
              label: 'Hayvan',
              children: animal ? (
                <span className="text-sm font-semibold">
                  {animal.earTag}{animal.name ? ` · ${animal.name}` : ''}
                </span>
              ) : (
                <span className="text-muted-foreground font-normal">Aktif atama yok</span>
              ),
            },
          ],
        },
      ]
    : [];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="gap-0 p-0 sm:max-w-2xl">
        {/* Başlık */}
        <DialogHeader className="flex flex-row items-center gap-3 border-b border-border/60 p-5">
          <div className="flex size-10 items-center justify-center rounded-md bg-primary/10 text-primary">
            <Cpu className="size-5" />
          </div>
          <div className="min-w-0 flex-1">
            <DialogTitle className="truncate font-mono text-base">
              {current?.deviceCode ?? '—'}
            </DialogTitle>
            <DialogDescription>Cihaz detayı</DialogDescription>
          </div>
          {current?.status && <DeviceStatusBadge status={current.status} />}
        </DialogHeader>

        {/* Bilgiler */}
        <div className="p-5 max-h-[75vh] overflow-y-auto">
          {isLoading && !data ? (
            <div className="space-y-4">
              <Skeleton className="h-28 w-full rounded-lg" />
              <Skeleton className="h-28 w-full rounded-lg" />
            </div>
          ) : current ? (
            <div className="space-y-4">
              {sections.map((section, sIdx) => {
                const Icon = section.icon;
                return (
                  <div
                    key={sIdx}
                    className="rounded-lg border border-border bg-card p-4 space-y-3.5"
                  >
                    {/* Bölüm Başlığı */}
                    <div className="flex items-center gap-1.5 border-b border-border/50 pb-2">
                      <Icon className={`size-4 text-muted-foreground ${section.iconClass || ''}`} />
                      <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                        {section.title}
                      </h4>
                    </div>

                    {/* Alanlar Izgarası */}
                    <div className={`grid gap-x-4 gap-y-3.5 ${section.gridCols}`}>
                      {section.fields.map((field, fIdx) => (
                        <div
                          key={fIdx}
                          className={field.full ? 'col-span-full' : ''}
                        >
                          <span className="block text-xs font-semibold uppercase leading-tight text-muted-foreground/75">
                            {field.label}
                          </span>
                          <div className="mt-0.5 text-sm font-semibold text-foreground">
                            {field.children ?? field.value ?? '—'}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : null}
        </div>

        {/* Footer — yalnızca düzenleme akışı varsa */}
        {onEdit && current && (
          <div className="flex justify-end gap-2 border-t border-border/60 p-4">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Kapat
            </Button>
            <Button
              className="gap-2"
              onClick={() => {
                onOpenChange(false);
                onEdit(current);
              }}
            >
              <Pencil className="h-4 w-4" />
              Düzenle
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
