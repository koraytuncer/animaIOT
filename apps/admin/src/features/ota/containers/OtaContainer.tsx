import { createFirmwareColumns } from '@/features/firmware/components/FirmwareColumns';
import { NO_PERMISSION_HINT, usePermission } from '@/hooks/usePermission';
import { FirmwareStatusBadge } from '@/features/firmware/components/FirmwareStatusBadge';
import { FirmwareUploadSheet } from '@/features/firmware/components/FirmwareUploadSheet';
import {
  useCreateRollout,
  useDeleteFirmware,
  useFirmwareList,
  useRolloutList,
  useUploadFirmware,
} from '@/features/firmware/hooks/useFirmware';
import type { FirmwareRolloutInput } from '@/features/firmware/schemas/firmwareSchema';
import type { FirmwareRollout, FirmwareVersion, RolloutResultSummary } from '@/features/firmware/types/firmwareTypes';
import { formatDateTime } from '@/lib/date';
import { firmwareDetailPath } from '@/routes/paths';
import { PAGE_HEADERS } from '@/lib/adminCopy';
import { FirmwareUpdateStatus } from '@repo/types';
import {
  Badge,
  Button,
  Card,
  DataTable,
  PageHeader,
  Progress,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@repo/ui';
import type { ColumnDef } from '@tanstack/react-table';
import {
  CheckCircle2,
  ChevronRight,
  Loader2,
  Package,
  Rocket,
  Upload,
  XCircle,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { RolloutWizard } from '../components/RolloutWizard';

const OTA_DETAIL_PATH = (id: string) => `/ota/${id}`;

function createRolloutColumns({
  onDetail,
}: {
  onDetail: (r: FirmwareRollout) => void;
}): ColumnDef<FirmwareRollout>[] {
  return [
    {
      accessorKey: 'firmwareVersion',
      header: 'Firmware',
      cell: ({ row }) => (
        <span className="font-mono font-medium">v{row.original.firmwareVersion}</span>
      ),
    },
    {
      accessorKey: 'status',
      header: 'Durum',
      cell: ({ row }) => <FirmwareStatusBadge status={row.original.status} />,
    },
    {
      id: 'progress',
      header: 'İlerleme',
      cell: ({ row }) => {
        const r = row.original;
        const pct = r.totalDevices === 0
          ? 0
          : Math.round((r.successCount / r.totalDevices) * 100);
        return (
          <div className="flex items-center gap-2 min-w-32">
            <Progress value={pct} className="flex-1" />
            <span className="text-xs text-muted-foreground whitespace-nowrap">
              {r.successCount}/{r.totalDevices}
            </span>
          </div>
        );
      },
    },
    {
      accessorKey: 'createdAt',
      header: 'Başlangıç',
      cell: ({ row }) => (
        <span className="text-xs text-muted-foreground">
          {formatDateTime(row.original.createdAt)}
        </span>
      ),
    },
    {
      id: 'actions',
      header: '',
      meta: { cellClassName: 'text-right' },
      cell: ({ row }) => (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onDetail(row.original)}
          className="text-xs"
        >
          Detay <ChevronRight className="size-3 ml-1" />
        </Button>
      ),
    },
  ];
}

export function OtaContainer() {
  const { canManage } = usePermission();
  const navigate = useNavigate();
  const [uploadOpen, setUploadOpen] = useState(false);
  const [wizardOpen, setWizardOpen] = useState(false);
  const [prefillFirmwareId, setPrefillFirmwareId] = useState<string | undefined>();
  const [lastResult, setLastResult] = useState<RolloutResultSummary | null>(null);
  const closeWizardTimeoutRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    return () => clearTimeout(closeWizardTimeoutRef.current);
  }, []);

  const { data: firmwares = [], isError: firmwareError } = useFirmwareList();
  const { data: rollouts = [], isError: rolloutError } = useRolloutList();
  const uploadFirmware = useUploadFirmware();
  const deleteFirmware = useDeleteFirmware();
  const createRollout = useCreateRollout();

  function handleUpload(values: Parameters<typeof uploadFirmware.mutate>[0]['input'], file: File) {
    uploadFirmware.mutate({ input: values, file }, {
      onSuccess: () => {
        setUploadOpen(false);
      },
    });
  }

  function handleDeploy(fw: FirmwareVersion) {
    setPrefillFirmwareId(fw._id);
    setWizardOpen(true);
  }

  function handleRolloutSubmit(input: FirmwareRolloutInput) {
    createRollout.mutate(input, {
      onSuccess: (result) => {
        setLastResult(result);
        clearTimeout(closeWizardTimeoutRef.current);
        closeWizardTimeoutRef.current = setTimeout(() => {
          setWizardOpen(false);
          setLastResult(null);
          setPrefillFirmwareId(undefined);
        }, 2500);
      },
    });
  }

  const firmwareColumns = createFirmwareColumns({
    onDetail: (fw) => navigate(firmwareDetailPath(fw._id)),
    onDelete: (id) => {
      deleteFirmware.mutate(id);
    },
    onDeploy: handleDeploy,
  });

  const rolloutColumns = createRolloutColumns({
    onDetail: (r) => navigate(OTA_DETAIL_PATH(r._id)),
  });

  const activeCount = rollouts.filter(r =>
    r.status === FirmwareUpdateStatus.InProgress || r.status === FirmwareUpdateStatus.Pending
  ).length;

  const toolbarActions = (
    <div className="flex items-center gap-2">
      <Button
        variant="outline"
        onClick={() => setUploadOpen(true)}
        disabled={!canManage}
        title={!canManage ? NO_PERMISSION_HINT : undefined}
      >
        <Upload className="size-4" />
        Firmware Yükle
      </Button>
      <Button
        onClick={() => { setPrefillFirmwareId(undefined); setWizardOpen(true); }}
        disabled={!canManage}
        title={!canManage ? NO_PERMISSION_HINT : undefined}
      >
        <Rocket className="size-4" />
        Yeni OTA Başlat
      </Button>
    </div>
  );

  return (
    <div className="p-4 lg:p-6 space-y-6">
      <PageHeader
        title={PAGE_HEADERS.ota}
        description="Firmware dağıtımlarını yönetin. Yeni bir rollout başlatın veya mevcut dağıtımları takip edin."
      />

      {/* Stats strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard
          icon={Package}
          label="Toplam Firmware"
          value={firmwares.length}
          iconClass="text-primary"
        />
        <StatCard
          icon={Loader2}
          label="Aktif Rollout"
          value={activeCount}
          iconClass="text-info"
        />
        <StatCard
          icon={CheckCircle2}
          label="Başarılı"
          value={rollouts.filter(r => r.status === FirmwareUpdateStatus.Success).length}
          iconClass="text-success"
        />
        <StatCard
          icon={XCircle}
          label="Hata"
          value={rollouts.filter(r => r.status === FirmwareUpdateStatus.Failed).length}
          iconClass="text-destructive"
        />
      </div>

      <Tabs defaultValue="rollouts">
        <TabsList>
          <TabsTrigger value="rollouts" className="gap-1.5">
            <Rocket className="size-3.5" />
            Rollout'lar
            {activeCount > 0 && (
              <Badge className="ml-1 h-4 min-w-4 rounded-full px-1 text-[10px]">
                {activeCount}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="firmware" className="gap-1.5">
            <Package className="size-3.5" />
            Firmware Deposu
          </TabsTrigger>
        </TabsList>

        <TabsContent value="rollouts" className="mt-4">
          {rolloutError ? (
            <p className="text-destructive text-sm">Rollout listesi yüklenemedi.</p>
          ) : (
            <DataTable
              columns={rolloutColumns}
              data={rollouts}
              emptyMessage="Henüz rollout başlatılmadı."
              searchPlaceholder="Firmware sürümü ara..."
              toolbarActions={toolbarActions}
            />
          )}
        </TabsContent>

        <TabsContent value="firmware" className="mt-4">
          {firmwareError ? (
            <p className="text-destructive text-sm">Firmware listesi yüklenemedi.</p>
          ) : (
            <DataTable
              columns={firmwareColumns}
              data={firmwares}
              emptyMessage="Henüz yüklenmiş firmware yok."
              searchPlaceholder="Sürüm ara..."
              toolbarActions={toolbarActions}
            />
          )}
        </TabsContent>
      </Tabs>

      <FirmwareUploadSheet
        open={uploadOpen}
        onOpenChange={setUploadOpen}
        loading={uploadFirmware.isPending}
        onUpload={handleUpload}
      />

      <RolloutWizard
        open={wizardOpen}
        onOpenChange={(v) => {
          setWizardOpen(v);
          if (!v) { setPrefillFirmwareId(undefined); setLastResult(null); }
        }}
        firmwares={firmwares}
        defaultFirmwareId={prefillFirmwareId}
        loading={createRollout.isPending}
        onSubmit={handleRolloutSubmit}
        lastResult={lastResult}
      />
    </div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  iconClass,
}: {
  icon: React.ElementType;
  label: string;
  value: number;
  iconClass?: string;
}) {
  return (
    <Card className="flex items-center gap-3 p-4">
      <div className={`rounded-md bg-muted p-2 ${iconClass}`}>
        <Icon className="size-4" />
      </div>
      <div>
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="text-xl font-semibold">{value}</p>
      </div>
    </Card>
  );
}

