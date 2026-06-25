import { Cpu } from 'lucide-react';
import { Card, CardHeader, CardTitle } from '@repo/ui';
import { InfoRow } from '@/components/common/InfoRow';
import {
  DEVICE_PROTOCOL_LABEL,
  DEVICE_TARGET_TYPE_LABEL,
  FIRMWARE_MODE_LABEL,
} from '@/lib/labels';
import { DeviceStatusBadge } from './DeviceStatusBadge';
import type { AdminDevice, DeviceAnimalInfo } from '../types/deviceTypes';

interface DeviceInfoCardProps {
  device: AdminDevice;
  animal: DeviceAnimalInfo | null;
  firmaName?: string;
  onFirmaClick?: () => void;
}

export function DeviceInfoCard({ device, animal, firmaName, onFirmaClick }: DeviceInfoCardProps) {
  return (
    <Card className="gap-0 overflow-hidden bg-gradient-to-t from-primary/5 to-card">
      <CardHeader className="flex flex-row items-center gap-3 border-b border-border/60 pb-4">
        <div className="flex size-10 items-center justify-center rounded-md bg-muted">
          <Cpu className="size-5 text-muted-foreground" />
        </div>
        <div className="min-w-0 flex-1">
          <CardTitle className="truncate font-mono text-base">{device.deviceCode}</CardTitle>
          <p className="text-xs text-muted-foreground">Cihaz detayı</p>
        </div>
      </CardHeader>
      <div className="divide-y divide-border/60 px-5 pb-4">
        <InfoRow label="Durum">
          <DeviceStatusBadge status={device.status} />
        </InfoRow>
        <InfoRow label="Firmware" value={device.firmwareVersion ?? '—'} />
        <InfoRow label="Protokol" value={DEVICE_PROTOCOL_LABEL[device.protocol]} />
        <InfoRow label="Hedef" value={DEVICE_TARGET_TYPE_LABEL[device.targetType]} />
        <InfoRow label="Firmware modu" value={FIRMWARE_MODE_LABEL[device.firmwareMode]} />
        <InfoRow label="Aralık" value={`${device.intervalSec} sn`} />
        <InfoRow label="Firma">
          {firmaName && onFirmaClick ? (
            <button
              type="button"
              className="text-sm font-semibold text-primary underline-offset-4 hover:underline"
              onClick={onFirmaClick}
            >
              {firmaName}
            </button>
          ) : (
            <span className="text-sm font-semibold text-muted-foreground">Atanmamış</span>
          )}
        </InfoRow>
        <InfoRow
          label="Hayvan"
          value={
            animal
              ? `${animal.earTag}${animal.name ? ` · ${animal.name}` : ''}`
              : 'Aktif atama yok'
          }
        />
      </div>
    </Card>
  );
}
