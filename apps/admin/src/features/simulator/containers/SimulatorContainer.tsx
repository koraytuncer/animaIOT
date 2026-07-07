import { useState } from 'react';
import { Play, Square, Plus, Copy, ServerCrash, RefreshCw, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { PAGE_HEADERS } from '@/lib/adminCopy';
import { PageHeader, Button, Badge, ConfirmDialog } from '@repo/ui';
import { ProvisionDialog } from '../components/ProvisionDialog';
import { SimDeviceTable } from '../components/SimDeviceTable';
import {
  useSimulatorStatus,
  useProvisionDevices,
  useStartDevices,
  useStopDevices,
  useSetScenario,
  useRemoveDevices,
  useClearFleet,
} from '../hooks/useSimulator';

const SERVE_COMMAND = 'npm run sim:serve';

export function SimulatorContainer() {
  const status = useSimulatorStatus();
  const provision = useProvisionDevices();
  const startDevices = useStartDevices();
  const stopDevices = useStopDevices();
  const setScenario = useSetScenario();
  const removeDevices = useRemoveDevices();
  const clearFleet = useClearFleet();

  const [provisionOpen, setProvisionOpen] = useState(false);
  const [removeCode, setRemoveCode] = useState<string | null>(null);
  const [clearOpen, setClearOpen] = useState(false);

  const devices = status.data?.devices ?? [];
  const runningCount = devices.filter((d) => d.running).length;

  function copyCommand() {
    navigator.clipboard.writeText(SERVE_COMMAND);
    toast.success('Komut kopyalandi.');
  }

  // Kontrol sunucusu erisilemiyor (serve calismiyor)
  if (status.isError) {
    return (
      <div className="p-4 lg:p-6">
        <PageHeader
          title={PAGE_HEADERS.simulator}
          description="Sanal cihazlarla sistemi uctan uca test edin."
        />
        <div className="mt-6 flex flex-col items-center gap-4 rounded-xl border border-dashed p-10 text-center">
          <div className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <ServerCrash className="size-6" />
          </div>
          <div>
            <h3 className="text-base font-semibold">Simulator servisi calismiyor</h3>
            <p className="mt-1 max-w-md text-sm text-muted-foreground">
              Kontrol sunucusuna baglanilamadi. Asagidaki komutla simulator kontrol servisini baslatin,
              ardindan bu sayfayi yenileyin.
            </p>
          </div>
          <div className="flex items-center gap-2 rounded-lg border bg-muted/40 px-3 py-2 font-mono text-sm">
            <span>{SERVE_COMMAND}</span>
            <Button variant="ghost" size="sm" className="h-7 px-2" onClick={copyCommand}>
              <Copy className="size-3.5" />
            </Button>
          </div>
          <Button variant="outline" onClick={() => status.refetch()}>
            <RefreshCw className="size-4" /> Yeniden dene
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 lg:p-6">
      <PageHeader
        title={PAGE_HEADERS.simulator}
        description="Sanal cihaz uret, filoyu baslat/durdur ve senaryolari canli degistir."
      />

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="gap-1.5 border-success/30 bg-success/5 text-success">
            <span className="size-1.5 rounded-full bg-success" /> Servis bagli
          </Badge>
          <span className="text-sm text-muted-foreground">
            {devices.length} cihaz · {runningCount} calisiyor
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            onClick={() => startDevices.mutate(undefined)}
            loading={startDevices.isPending}
            disabled={devices.length === 0}
          >
            <Play className="size-4" /> Tumunu Baslat
          </Button>
          <Button
            variant="outline"
            onClick={() => stopDevices.mutate(undefined)}
            loading={stopDevices.isPending}
            disabled={runningCount === 0}
          >
            <Square className="size-4" /> Tumunu Durdur
          </Button>
          <Button
            variant="outline"
            className="text-muted-foreground hover:text-destructive"
            onClick={() => setClearOpen(true)}
            disabled={devices.length === 0}
          >
            <Trash2 className="size-4" /> Temizle
          </Button>
          <Button onClick={() => setProvisionOpen(true)}>
            <Plus className="size-4" /> Sanal Cihaz Uret
          </Button>
        </div>
      </div>

      <div className="mt-4">
        <SimDeviceTable
          devices={devices}
          onScenarioChange={(deviceCode, scenario) => setScenario.mutate({ deviceCode, scenario })}
          onRemove={setRemoveCode}
        />
      </div>

      <ProvisionDialog
        open={provisionOpen}
        onOpenChange={setProvisionOpen}
        loading={provision.isPending}
        onSubmit={(payload) =>
          provision.mutate(payload, { onSuccess: () => setProvisionOpen(false) })
        }
      />

      <ConfirmDialog
        open={removeCode !== null}
        onOpenChange={(open) => !open && setRemoveCode(null)}
        title="Cihazi sil"
        description={`${removeCode ?? ''} simulatorden silinecek (devices.json'dan da kaldirilir).`}
        destructive
        confirmLabel="Sil"
        onConfirm={() => {
          if (removeCode) removeDevices.mutate([removeCode]);
          setRemoveCode(null);
        }}
      />

      <ConfirmDialog
        open={clearOpen}
        onOpenChange={setClearOpen}
        title="Tum sanal cihazlari temizle"
        description={`${devices.length} cihaz simulatorden ve devices.json'dan silinir. Bu islem geri alinamaz.`}
        destructive
        confirmLabel="Temizle"
        onConfirm={() => {
          clearFleet.mutate();
          setClearOpen(false);
        }}
      />
    </div>
  );
}
