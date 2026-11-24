import { useState } from 'react';
import { NO_PERMISSION_HINT, usePermission } from '@/hooks/usePermission';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, Button, Badge, Skeleton, cn } from '@repo/ui';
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
  ChevronDown,
  OctagonAlert,
} from 'lucide-react';
import { useRolloutDetail, useCancelRollout } from '@/features/firmware/hooks/useFirmware';
import { FirmwareStatusBadge } from '@/features/firmware/components/FirmwareStatusBadge';
import { formatDateTime } from '@/lib/date';
import type { FirmwareUpdateRecord } from '@/features/firmware/types/firmwareTypes';
import { FirmwareUpdateStatus } from '@repo/types';

const TARGET_TYPE_LABELS: Record<string, string> = {
  all: 'Tüm Cihazlar',
  partners: 'Partnerya Göre',
  devices: 'Belirli Cihazlar',
  hardware_type: 'Donanım Tipine Göre',
};

function RecordStatusIcon({ status }: { status: FirmwareUpdateStatus }) {
  switch (status) {
    case FirmwareUpdateStatus.Success:
      return <CheckCircle2 className="size-4 text-success" />;
    case FirmwareUpdateStatus.Failed:
      return <XCircle className="size-4 text-destructive" />;
    case FirmwareUpdateStatus.InProgress:
      return <Loader2 className="size-4 animate-spin text-info" />;
    case FirmwareUpdateStatus.Cancelled:
      return <Ban className="size-4 text-muted-foreground" />;
    default:
      return <Clock className="size-4 text-warning" />;
  }
}

interface SegmentedProgressProps {
  success: number;
  failed: number;
  inProgress: number;
  pending: number;
  total: number;
}

function SegmentedProgressBar({ success, failed, inProgress, pending, total }: SegmentedProgressProps) {
  const pct = (n: number) => (total === 0 ? 0 : (n / total) * 100);
  const completed = success + failed;

  // Dilimler soldan sağa birikimli konumlanır.
  const segments = [
    { label: 'başarılı', count: success, className: 'fill-success' },
    { label: 'hata', count: failed, className: 'fill-destructive' },
    { label: 'devam ediyor', count: inProgress, className: 'fill-info' },
    { label: 'bekliyor', count: pending, className: 'fill-warning/50' },
  ]
    .filter((segment) => segment.count > 0)
    .map((segment, index, list) => ({
      ...segment,
      width: pct(segment.count),
      offset: list.slice(0, index).reduce((sum, previous) => sum + pct(previous.count), 0),
    }));

  return (
    <div className="space-y-2">
      {/* Dilim genişlikleri SVG öznitelikleriyle verilir (inline style kullanılmaz). */}
      <svg
        className="h-2.5 w-full overflow-hidden rounded-full bg-muted"
        role="img"
        aria-label={`${completed}/${total} tamamlandı`}
      >
        {segments.map((segment) => (
          <rect
            key={segment.label}
            x={`${segment.offset}%`}
            width={`${segment.width}%`}
            height="100%"
            className={segment.className}
          >
            <title>{`${segment.count} ${segment.label}`}</title>
          </rect>
        ))}
      </svg>
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <span className="size-2 rounded-full bg-success" /> Başarılı
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-2 rounded-full bg-destructive" /> Hata
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-2 rounded-full bg-info" /> Devam ediyor
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-2 rounded-full bg-warning/50" /> Bekliyor
        </span>
        <span className="ml-auto font-medium text-foreground">
          {completed}/{total} tamamlandı
        </span>
      </div>
    </div>
  );
}

export function OtaDetailContainer() {
  const { id = '' } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data, isLoading } = useRolloutDetail(id);
  const cancelRollout = useCancelRollout();
  const { canManage } = usePermission();

  function handleCancel() {
    cancelRollout.mutate(id);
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
  const pct = total === 0 ? 0 : Math.round((successCount / total) * 100);

  const canCancel =
    rollout.status === FirmwareUpdateStatus.Pending ||
    rollout.status === FirmwareUpdateStatus.InProgress;

  return (
    <div className="space-y-6 p-4 lg:p-6">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" aria-label="Geri" onClick={() => navigate(-1)}>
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
            disabled={!canManage}
            title={!canManage ? NO_PERMISSION_HINT : undefined}
            className="text-destructive hover:text-destructive"
          >
            <Ban className="size-3.5 mr-1.5" />
            İptal Et
          </Button>
        )}
      </div>

      {rollout.haltedAt && (
        <div className="flex items-start gap-2.5 rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3">
          <OctagonAlert className="mt-0.5 size-4 shrink-0 text-destructive" />
          <div className="text-sm">
            <p className="font-medium text-destructive">
              Dağıtım otomatik durduruldu — {formatDateTime(rollout.haltedAt)}
            </p>
            <p className="mt-0.5 text-muted-foreground">
              {rollout.haltReason ?? 'Hata oranı belirlenen eşiği aştı.'} Bekleyen cihazlara güncelleme
              gönderilmedi.
            </p>
          </div>
        </div>
      )}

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
          <p className="font-medium">
            {rollout.scheduleType === 'immediate'
              ? 'Hemen'
              : rollout.scheduledAt
                ? formatDateTime(rollout.scheduledAt)
                : '—'}
          </p>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-2 text-muted-foreground mb-1">
            <Cpu className="size-4" />
            <span className="text-xs font-medium uppercase tracking-wide">Toplam Cihaz</span>
          </div>
          <p className="font-semibold text-lg">{total}</p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {rollout.eligibleDevices !== undefined && rollout.eligibleDevices !== total
              ? `${rollout.eligibleDevices} uygun cihazdan${rollout.percentage ? ` (%${rollout.percentage})` : ''}`
              : 'Uygun cihazların tamamı'}
            {rollout.failureThresholdPercent
              ? ` · durdurma eşiği %${rollout.failureThresholdPercent}`
              : ''}
          </p>
        </Card>
      </div>

      <Card className="p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <BarChart3 className="size-4 text-primary" />
            <span className="font-medium">İlerleme</span>
          </div>
          <span className="text-2xl font-bold text-primary">{pct}%</span>
        </div>
        <SegmentedProgressBar
          success={successCount}
          failed={failed}
          inProgress={inProgress}
          pending={pending}
          total={total}
        />
        <div className="mt-4 flex flex-wrap items-center gap-4 text-sm">
          <span className="flex items-center gap-1.5 text-success">
            <CheckCircle2 className="size-3.5" /> {successCount} başarılı
          </span>
          <span className="flex items-center gap-1.5 text-destructive">
            <XCircle className="size-3.5" /> {failed} hata
          </span>
          <span className="flex items-center gap-1.5 text-info">
            <Loader2 className="size-3.5" /> {inProgress} devam ediyor
          </span>
          <span className="flex items-center gap-1.5 text-warning">
            <Clock className="size-3.5" /> {pending} bekliyor
          </span>
        </div>
      </Card>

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
  const [open, setOpen] = useState(false);
  const hasErrorDetail = Boolean(record.errorMessage);

  return (
    <div className="group">
      <button
        type="button"
        disabled={!hasErrorDetail}
        onClick={() => hasErrorDetail && setOpen(v => !v)}
        className={cn(
          'flex w-full items-center justify-between px-5 py-3 text-left transition-colors',
          hasErrorDetail && 'cursor-pointer hover:bg-muted/30',
          !hasErrorDetail && 'cursor-default',
        )}
      >
        <div className="flex items-center gap-3 min-w-0">
          <RecordStatusIcon status={record.status} />
          <div className="min-w-0">
            <span className="font-mono text-sm font-medium">{record.deviceCode}</span>
            <p className="text-xs text-muted-foreground mt-0.5">
              {record.fromVersion} → {record.toVersion}
              {record.attempt > 1 && (
                <span className="ml-2 text-warning">({record.attempt}. deneme)</span>
              )}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {hasErrorDetail && (
            <Badge variant="outline" className="text-destructive border-destructive/30">
              Hata
            </Badge>
          )}
          <span className="text-xs text-muted-foreground whitespace-nowrap">
            {formatDateTime(record.completedAt ?? record.startedAt)}
          </span>
          {hasErrorDetail && (
            <ChevronDown
              className={cn('size-4 text-muted-foreground transition-transform', open && 'rotate-180')}
            />
          )}
        </div>
      </button>
      {hasErrorDetail && open && (
        <div className="border-t border-destructive/20 bg-destructive/5 px-5 py-3 pl-12">
          <p className="text-xs font-medium text-destructive mb-1">Hata detayı</p>
          <p className="text-sm text-destructive/90 font-mono break-all">{record.errorMessage}</p>
        </div>
      )}
    </div>
  );
}
