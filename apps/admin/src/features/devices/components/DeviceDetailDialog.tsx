import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { Cpu, Pencil } from 'lucide-react';
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  Skeleton,
} from '@repo/ui';
import { DeviceProtocol } from '@repo/types';
import {
  DEVICE_PROTOCOL_LABEL,
  DEVICE_TARGET_TYPE_LABEL,
  FIRMWARE_MODE_LABEL,
} from '@/lib/labels';
import { firmDetailPath } from '@/routes/paths';
import { DeviceStatusBadge } from './DeviceStatusBadge';
import { useDeviceDetail } from '../hooks/useDevices';
import type { AdminDevice } from '../types/deviceTypes';

interface DeviceDetailDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  device: AdminDevice | null;
  /** Verilirse footer'da "Düzenle" düğmesi gösterilir */
  onEdit?: (device: AdminDevice) => void;
}

// Tek bir etiket/değer hücresi
function Field({
  label,
  value,
  children,
  full,
}: {
  label: string;
  value?: string;
  children?: ReactNode;
  full?: boolean;
}) {
  return (
    <div className={full ? 'sm:col-span-2' : undefined}>
      <p className="text-xs text-muted-foreground">{label}</p>
      <div className="mt-0.5 text-sm font-medium">{children ?? value ?? '—'}</div>
    </div>
  );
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
  const firma = current?.assignedToFirmId ?? null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="gap-0 p-0 sm:max-w-xl">
        {/* Başlık */}
        <DialogHeader className="flex flex-row items-center gap-3 border-b border-border/60 p-5">
          <div className="flex size-10 items-center justify-center rounded-md bg-muted">
            <Cpu className="size-5 text-muted-foreground" />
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
        <div className="p-5">
          {isLoading && !data ? (
            <div className="grid grid-cols-2 gap-x-6 gap-y-5">
              {Array.from({ length: 8 }).map((_, i) => (
                <Skeleton key={i} className="h-9 w-full" />
              ))}
            </div>
          ) : current ? (
            <div className="grid grid-cols-2 gap-x-6 gap-y-5">
              <Field label="Firmware" value={current.firmwareVersion ?? '—'} />
              <Field label="Firmware Modu" value={FIRMWARE_MODE_LABEL[current.firmwareMode]} />
              <Field label="Protokol" value={DEVICE_PROTOCOL_LABEL[current.protocol]} />
              <Field label="Hedef Tipi" value={DEVICE_TARGET_TYPE_LABEL[current.targetType]} />
              <Field label="Gönderim Aralığı" value={`${current.intervalSec} sn`} />
              <Field label="OTA" value={current.otaEnabled ? 'Etkin' : 'Pasif'} />
              <Field label="Hedef Endpoint" full>
                <span className="break-all font-mono text-xs">
                  {current.targetEndpoint || '—'}
                </span>
              </Field>
              <Field label="Firma">
                {firma ? (
                  <button
                    type="button"
                    className="text-primary underline-offset-4 hover:underline"
                    onClick={() => {
                      onOpenChange(false);
                      navigate(firmDetailPath(firma._id));
                    }}
                  >
                    {firma.name}
                  </button>
                ) : (
                  <span className="text-muted-foreground">Atanmamış</span>
                )}
              </Field>
              <Field
                label="Hayvan"
                value={
                  animal
                    ? `${animal.earTag}${animal.name ? ` · ${animal.name}` : ''}`
                    : 'Aktif atama yok'
                }
              />

              {/* LoRa — yalnızca protokol LoRa ise */}
              {current.protocol === DeviceProtocol.Lora && (
                <>
                  <Field label="LoRa Gateway" value={current.lora?.gateway || '—'} />
                  <Field
                    label="Frekans"
                    value={current.lora?.frequency ? `${current.lora.frequency} MHz` : '—'}
                  />
                  <Field
                    label="Spreading Factor"
                    value={current.lora?.spreadingFactor?.toString() ?? '—'}
                  />
                </>
              )}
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
