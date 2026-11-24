import { useParams } from 'react-router-dom';
import { DetailPageLayout } from '@/components/common/DetailPageLayout';
import { InfoRow } from '@/components/common/InfoRow';
import { ROUTES } from '@/routes/paths';
import { Card, Skeleton } from '@repo/ui';
import { useFirmwareDetail } from '../hooks/useFirmware';
import { FirmwareStatusBadge } from '../components/FirmwareStatusBadge';
import { formatDateTime } from '@/lib/date';

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function FirmwareDetailContainer() {
  const { id = '' } = useParams<{ id: string }>();
  const { data, isLoading } = useFirmwareDetail(id);

  if (isLoading) {
    return (
      <div className="space-y-6 p-6 lg:p-8">
        <Skeleton className="h-8 w-48" />
        <div className="flex flex-col gap-6 lg:flex-row">
          <Skeleton className="h-72 w-full lg:w-80" />
          <Skeleton className="h-96 flex-1" />
        </div>
      </div>
    );
  }
  if (!data) return null;

  const { firmware, rollouts, history } = data;

  return (
    <DetailPageLayout
      title={`Firmware v${firmware.version}`}
      backTo={ROUTES.firmware}
      sidebar={
        <Card className="gap-0 overflow-hidden p-0">
          <div className="divide-y divide-border/60 px-5 py-1">
            <InfoRow label="Versiyon" value={firmware.version} />
            <InfoRow label="Donanim Tipi" value={firmware.hardwareType} />
            <InfoRow label="Dosya" value={firmware.fileName} />
            <InfoRow label="Boyut" value={formatFileSize(firmware.fileSize)} />
            <InfoRow label="Checksum" value={firmware.checksum} />
            <InfoRow label="Yuklenme" value={formatDateTime(firmware.createdAt)} />
          </div>
          {firmware.releaseNote && (
            <div className="border-t border-border/60 px-5 py-3">
              <p className="text-sm text-muted-foreground">{firmware.releaseNote}</p>
            </div>
          )}
        </Card>
      }
    >
      {/* Dagitimlar */}
      <Card className="p-0">
        <div className="border-b border-border/60 px-6 py-4">
          <h2 className="text-base font-semibold">Dagitimlar</h2>
        </div>
        <div className="divide-y divide-border/60">
          {rollouts.length === 0 ? (
            <p className="px-6 py-4 text-sm text-muted-foreground">Henuz dagitim yok.</p>
          ) : (
            rollouts.map((r) => (
              <div key={r._id} className="flex items-center justify-between px-6 py-3">
                <div>
                  <FirmwareStatusBadge status={r.status} />
                  <span className="ml-2 text-sm">
                    {r.successCount}/{r.totalDevices} basarili
                  </span>
                </div>
                <span className="text-xs text-muted-foreground">{formatDateTime(r.createdAt)}</span>
              </div>
            ))
          )}
        </div>
      </Card>

      {/* Guncelleme Gecmisi */}
      <Card className="p-0">
        <div className="border-b border-border/60 px-6 py-4">
          <h2 className="text-base font-semibold">Guncelleme Gecmisi</h2>
        </div>
        <div className="divide-y divide-border/60">
          {history.length === 0 ? (
            <p className="px-6 py-4 text-sm text-muted-foreground">Henuz guncelleme kaydi yok.</p>
          ) : (
            history.map((h) => (
              <div key={h._id} className="flex items-center justify-between px-6 py-3">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-sm font-medium">{h.deviceCode}</span>
                  <span className="text-xs text-muted-foreground">
                    {h.fromVersion} &rarr; {h.toVersion}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <FirmwareStatusBadge status={h.status} />
                  <span className="text-xs text-muted-foreground">
                    {formatDateTime(h.startedAt)}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </Card>
    </DetailPageLayout>
  );
}
