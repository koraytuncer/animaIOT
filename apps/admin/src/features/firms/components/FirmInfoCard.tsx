import { Building2 } from 'lucide-react';
import { Card, CardHeader, CardTitle } from '@repo/ui';
import { InfoRow } from '@/components/common/InfoRow';
import { FirmaStatusBadge } from './FirmaStatusBadge';
import type { Firma } from '../types/firmTypes';

interface FirmInfoCardProps {
  firma: Firma;
}

export function FirmInfoCard({ firma }: FirmInfoCardProps) {
  return (
    <Card className="gap-0 overflow-hidden bg-gradient-to-t from-primary/5 to-card">
      <CardHeader className="flex flex-row items-center gap-3 border-b border-border/60 pb-4">
        <div className="flex size-10 items-center justify-center rounded-md bg-muted">
          <Building2 className="size-5 text-muted-foreground" />
        </div>
        <div className="min-w-0 flex-1">
          <CardTitle className="truncate text-base">{firma.name}</CardTitle>
          <p className="truncate text-xs text-muted-foreground">{firma.email}</p>
        </div>
      </CardHeader>
      <div className="divide-y divide-border/60 px-5 pb-4">
        <InfoRow label="Durum">
          <FirmaStatusBadge status={firma.status} />
        </InfoRow>
        <InfoRow label="Telefon" value={firma.phone} />
        <InfoRow label="Yetkili" value={firma.contactName} />
        <InfoRow label="Vergi No" value={firma.taxNumber} />
        <InfoRow label="Vergi Dairesi" value={firma.taxOffice} />
        <InfoRow label="Şehir" value={firma.locationLabel} />
      </div>
    </Card>
  );
}
