import { useParams, useNavigate } from 'react-router-dom';
import { Card, Button, Badge, Skeleton } from '@repo/ui';
import {
  ArrowLeft,
  Rocket,
  Package,
  Target,
  Calendar,
  Cpu,
  CheckCircle2,
  XCircle,
  Clock,
  Loader2,
  Ban,
  BarChart3,
} from 'lucide-react';
import { useRolloutDetail, useCancelRollout } from '@/features/firmware/hooks/useFirmware';
import { FirmwareStatusBadge } from '@/features/firmware/components/FirmwareStatusBadge';
import { formatDateTime } from '@/lib/date';
import type { FirmwareUpdateRecord } from '@/features/firmware/types/firmwareTypes';
import { FirmwareUpdateStatus } from '@repo/types';
import { toast } from 'sonner';

const TARGET_TYPE_LABELS: Record<string, string> = {
  all: 'Tüm Cihazlar',
  firms: 'Firmaya Göre',
  devices: 'Belirli Cihazlar',
  hardware_type: 'Donanım Tipine Göre',
};

function RecordStatusIcon({ status }: { status: FirmwareUpdateStatus }) {
  switch (status) {
    case FirmwareUpdateStatus.Success:
      return <CheckCircle2 className="size-4 text-green-500" />;
    case FirmwareUpdateStatus.Failed:
      return <XCircle className="size-4 text-red-500" />;
    case FirmwareUpdateStatus.InProgress:
      return <Loader2 className="size-4 animate-spin text-blue-500" />;
    case FirmwareUpdateStatus.Cancelled:
      return <Ban className="size-4 text-muted-foreground" />;
    default:
      return <Clock className="size-4 text-amber-500" />;
  }
}

function ProgressBar({ value, max, className }: { value: number; max: number; className?: string }) {
  const pct = max === 0 ? 0 : Math.round((value / max) * 100);
  return (
    <div className={`w-full rounded-full bg-muted h-2 overflow-hidden ${className}`}>
      <div
        className="h-2 rounded-full bg-primary transition-all duration-500"
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

export function OtaDetailContainer() {
  const { id = '' } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data, isLoading } = useRolloutDetail(id);
  const cancelRollout = useCancelRollout();

  function handleCancel() {
    cancelRollout.mutate(id, {
      onSuccess: () => toast.success('Rollout iptal edildi'),
      onError: () => toast.error('İptal işlemi başarısız'),
    });
  }

  if (isLoading) {
    return (
      <div className="space-y-6 p-6 lg:p-8">
        <Skeleton className="h-8 w-48" />
        <div className="grid gap-4 md:grid-cols-3">
          {[0, 1, 2].map(i => <Skeleton key={i} className="h-28" />)}
        </div>
        <Skeleton className="h-64" />
      </div>
    );
  }

  if (!data) return null;

  const { rollout, records } = data;
  const inProgress = records.filter(r => r.status === FirmwareUpdateStatus.InProgress).length;
  const pending = records.filter(r => r.status === FirmwareUpdateStatus.Pending).length;
  const failed = records.filter(r => r.status === FirmwareUpdateStatus.Failed).length;
  const successCount = records.filter(r => r.status === FirmwareUpdateStatus.Success).length;
  const total = rollout.totalDevices || records.length;
  const pct = total === 0 ? 0 : Math.round((rollout.successCount / total) * 100);

  const canCancel = rollout.status === FirmwareUpdateStatus.Pending || rollout.status === FirmwareUpdateStatus.InProgress;

  return (
    <div className="space-y-6 p-4 lg:p-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
            <ArrowLeft className="size-4" />
          </Button>
          <div>
            <div className="flex items-center gap-2">
              <Rocket className="size-5 text-primary" />
              <h1 className="text-xl font-semibold">OTA Dağıtım Detayı</h1>
              <FirmwareStatusBadge status={rollout.status} />
            </div>
            <p className="mt-0.5 text-sm text-muted-foreground">
              {formatDateTime(rollout.createdAt)}
            </p>
          </div>
        </div>
        {canCancel && (
          <Button
            variant="outline"
            size="sm"
            onClick={handleCancel}
            loading={cancelRollout.isPending}
            className="text-destructive hover:text-destructive"
          >
            <Ban className="size-3.5 mr-1.5" />
            İptal Et
          </Button>
        )}
      </div>

      {/* Info cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card className="p-4">
          <div className="flex items-center gap-2 text-muted-foreground mb-1">
            <Package className="size-4" />
            <span className="text-xs font-medium uppercase tracking-wide">Firmware</span>
          </div>
          <p className="font-mono font-semibold">v{rollout.firmwareVersion}</p>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-2 text-muted-foreground mb-1">
            <Target className="size-4" />
            <span className="text-xs font-medium uppercase tracking-wide">Hedef</span>
          </div>
          <p className="font-medium">{TARGET_TYPE_LABELS[rollout.targetType] ?? rollout.targetType}</p>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-2 text-muted-foreground mb-1">
            <Calendar className="size-4" />
            <span className="text-xs font-medium uppercase tracking-wide">Zamanlama</span>
          </div>
          <p className="font-medium">{rollout.scheduleType === 'immediate' ? 'Hemen' : (rollout.scheduledAt ? formatDateTime(rollout.scheduledAt) : '—')}</p>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-2 text-muted-foreground mb-1">
            <Cpu className="size-4" />
            <span className="text-xs font-medium uppercase tracking-wide">Toplam Cihaz</span>
          </div>
          <p className="font-semibold text-lg">{total}</p>
        </Card>
      </div>

      {/* Progress */}
      <Card className="p-5">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <BarChart3 className="size-4 text-primary" />
            <span className="font-medium">İlerleme</span>
          </div>
          <span className="text-2xl font-bold text-primary">{pct}%</span>
        </div>
        <ProgressBar value={rollout.successCount} max={total} />
        <div className="mt-3 flex items-center gap-4 text-sm">
          <span className="flex items-center gap-1.5 text-green-600">
            <CheckCircle2 className="size-3.5" /> {successCount} başarılı
          </span>
          <span className="flex items-center gap-1.5 text-red-600">
            <XCircle className="size-3.5" /> {failed} hata
          </span>
          <span className="flex items-center gap-1.5 text-blue-600">
            <Loader2 className="size-3.5" /> {inProgress} devam ediyor
          </span>
          <span className="flex items-center gap-1.5 text-amber-600">
            <Clock className="size-3.5" /> {pending} bekliyor
          </span>
        </div>
      </Card>

      {/* Device records table */}
      <Card className="p-0 overflow-hidden">
        <div className="flex items-center justify-between border-b border-border/60 px-5 py-3.5">
          <h2 className="font-semibold">Cihaz Güncelleme Kayıtları</h2>
          <Badge variant="outline">{records.length} kayıt</Badge>
        </div>
        <div className="divide-y divide-border/60">
          {records.length === 0 ? (
            <p className="px-5 py-6 text-sm text-muted-foreground text-center">
              Henüz güncelleme kaydı yok.
            </p>
          ) : (
            records.map(r => <RecordRow key={r._id} record={r} />)
          )}
        </div>
      </Card>
    </div>
  );
}

function RecordRow({ record }: { record: FirmwareUpdateRecord }) {
  return (
    <div className="flex items-center justify-between px-5 py-3 hover:bg-muted/30 transition-colors">
      <div className="flex items-center gap-3">
        <RecordStatusIcon status={record.status} />
        <div>
          <span className="font-mono text-sm font-medium">{record.deviceCode}</span>
          <p className="text-xs text-muted-foreground mt-0.5">
            {record.fromVersion} → {record.toVersion}
            {record.attempt > 1 && (
              <span className="ml-2 text-amber-500">({record.attempt}. deneme)</span>
            )}
          </p>
        </div>
      </div>
      <div className="flex items-center gap-3 text-right">
        {record.errorMessage && (
          <span className="max-w-40 truncate text-xs text-red-500">{record.errorMessage}</span>
        )}
        <span className="text-xs text-muted-foreground whitespace-nowrap">
          {formatDateTime(record.startedAt)}
        </span>
      </div>
    </div>
  );
}
