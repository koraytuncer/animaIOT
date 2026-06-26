import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { CheckCircle, Link2, RefreshCw, Unlink } from 'lucide-react';
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  ConfirmDialog,
  DataTable,
  Input,
  Label,
  Skeleton,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@repo/ui';
import { FirmaStatus } from '@repo/types';
import { DetailPageLayout } from '@/components/common/DetailPageLayout';
import { FirmConfigTemplateForm } from '../components/FirmConfigTemplateForm';
import { FirmaStatusBadge } from '../components/FirmaStatusBadge';
import { FirmInfoCard } from '../components/FirmInfoCard';
import { AssignDevicesSheet } from '../components/AssignDevicesSheet';
import { createDeviceColumns } from '@/features/devices/components/DeviceColumns';
import { DeviceDetailDialog } from '@/features/devices/components/DeviceDetailDialog';
import { useUnassignedDevices, useUnassignDeviceFromFirm } from '@/features/devices/hooks/useDevices';
import type { AdminDevice } from '@/features/devices/types/deviceTypes';
import {
  useApproveFirm,
  useAssignDevicesToFirm,
  useFirmDetail,
  useRegenerateApiKey,
  useUpdateFirm,
  useUpdateFirmConfig,
} from '../hooks/useFirms';
import { ROUTES } from '@/routes/paths';

export function FirmDetailContainer() {
  const { id = '' } = useParams<{ id: string }>();
  const { data, isLoading } = useFirmDetail(id);
  const { data: unassignedDevices = [] } = useUnassignedDevices();
  const approveFirm = useApproveFirm();
  const regenerateApiKey = useRegenerateApiKey();
  const updateFirm = useUpdateFirm();
  const updateConfig = useUpdateFirmConfig();
  const assignDevices = useAssignDevicesToFirm();
  const unassignDevice = useUnassignDeviceFromFirm();
  const [assignOpen, setAssignOpen] = useState(false);
  const [regenOpen, setRegenOpen] = useState(false);
  const [unassignTarget, setUnassignTarget] = useState<AdminDevice | null>(null);
  const [detailDevice, setDetailDevice] = useState<AdminDevice | null>(null);
  const [bulkUnassign, setBulkUnassign] = useState<{ ids: string[]; clear: () => void } | null>(
    null,
  );

  if (isLoading) {
    return (
      <div className="space-y-6 p-6 lg:p-8">
        <Skeleton className="h-8 w-48" />
        <div className="flex flex-col gap-6 lg:flex-row">
          <Skeleton className="h-[420px] w-full lg:w-80" />
          <Skeleton className="h-[420px] flex-1" />
        </div>
      </div>
    );
  }
  if (!data) return null;

  const { firma, devices } = data;

  const deviceColumns = createDeviceColumns({
    onDetail: setDetailDevice,
    onUnassign: (device) => setUnassignTarget(device),
  });

  return (
    <DetailPageLayout
      title="Firma Detayı"
      backTo={ROUTES.firms}
      badge={<FirmaStatusBadge status={firma.status} />}
      sidebar={
        <>
          <FirmInfoCard firma={firma} />
          {firma.status === FirmaStatus.Pending && (
            <Button
              className="w-full gap-2"
              disabled={approveFirm.isPending}
              onClick={() => approveFirm.mutate(id)}
            >
              <CheckCircle className="h-4 w-4" />
              Onayla
            </Button>
          )}
        </>
      }
    >
      <Tabs defaultValue="devices" className="w-full">
        <TabsList variant="line" className="mb-4">
          <TabsTrigger value="devices">Cihazlar</TabsTrigger>
          <TabsTrigger value="integration">Entegrasyon</TabsTrigger>
          <TabsTrigger value="config">Config Şablonu</TabsTrigger>
        </TabsList>

        {/* Atanan cihazlar */}
        <TabsContent value="devices">
          <DataTable
            columns={deviceColumns}
            data={devices}
            enableSelection
            emptyMessage="Bu firmaya henüz cihaz atanmadı."
            searchPlaceholder="Cihaz ara..."
            toolbarActions={
              firma.status === FirmaStatus.Active ? (
                <Button className="gap-2" onClick={() => setAssignOpen(true)}>
                  <Link2 className="h-4 w-4" />
                  Cihaz Ata
                </Button>
              ) : undefined
            }
            bulkActions={(rows, clearSelection) => (
              <Button
                variant="destructive"
                onClick={() =>
                  setBulkUnassign({ ids: rows.map((r) => r._id), clear: clearSelection })
                }
              >
                <Unlink className="h-4 w-4" />
                Atamayı kaldır
              </Button>
            )}
          />
        </TabsContent>

        {/* API & Webhook */}
        <TabsContent value="integration">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Entegrasyon Anahtarları
              </CardTitle>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setRegenOpen(true)}
                disabled={regenerateApiKey.isPending}
              >
                <RefreshCw className="h-4 w-4" />
                Yenile
              </Button>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>API Key</Label>
                <Input readOnly value={firma.apiKey} className="font-mono text-xs" />
              </div>
              <div className="space-y-2">
                <Label>Webhook Secret</Label>
                <Input readOnly value={firma.webhookSecret} className="font-mono text-xs" />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="webhookUrl">Webhook URL</Label>
                <Input
                  id="webhookUrl"
                  defaultValue={firma.webhookUrl ?? ''}
                  placeholder="https://firma.com/webhook"
                  onBlur={(e) => {
                    const value = e.target.value.trim();
                    if (value === (firma.webhookUrl ?? '')) return;
                    updateFirm.mutate({ id, input: { webhookUrl: value || undefined } });
                  }}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Cihaz config şablonu */}
        <TabsContent value="config">
          <FirmConfigTemplateForm
            defaults={firma.deviceDefaults}
            loading={updateConfig.isPending}
            onSubmit={(input) => updateConfig.mutate({ id, input })}
          />
        </TabsContent>
      </Tabs>

      <AssignDevicesSheet
        open={assignOpen}
        onOpenChange={setAssignOpen}
        devices={unassignedDevices}
        loading={assignDevices.isPending}
        onAssign={(deviceIds) =>
          assignDevices.mutate({ id, deviceIds }, { onSuccess: () => setAssignOpen(false) })
        }
      />

      <ConfirmDialog
        open={unassignTarget !== null}
        onOpenChange={(open) => !open && setUnassignTarget(null)}
        title="Atamayı kaldır"
        description={
          unassignTarget
            ? `${unassignTarget.deviceCode} cihazının ${firma.name} firmasından atamasını kaldırmak istiyor musunuz?`
            : ''
        }
        destructive
        confirmLabel="Atamayı kaldır"
        onConfirm={() => {
          if (!unassignTarget) return;
          unassignDevice.mutate(
            { id: unassignTarget._id, firmId: id },
            { onSuccess: () => setUnassignTarget(null) },
          );
        }}
      />

      <ConfirmDialog
        open={bulkUnassign !== null}
        onOpenChange={(open) => !open && setBulkUnassign(null)}
        title="Seçili cihazların atamasını kaldır"
        description={`${bulkUnassign?.ids.length ?? 0} cihazın ${firma.name} firmasından ataması kaldırılacak.`}
        destructive
        confirmLabel="Atamayı kaldır"
        onConfirm={() => {
          if (!bulkUnassign) return;
          bulkUnassign.ids.forEach((deviceId) =>
            unassignDevice.mutate({ id: deviceId, firmId: id }),
          );
          bulkUnassign.clear();
          setBulkUnassign(null);
        }}
      />

      <ConfirmDialog
        open={regenOpen}
        onOpenChange={setRegenOpen}
        title="API anahtarlarını yenile"
        description="Mevcut anahtarlar geçersiz olur. Firma entegrasyonunu güncellemesi gerekir."
        destructive
        confirmLabel="Yenile"
        onConfirm={() => {
          regenerateApiKey.mutate(id);
          setRegenOpen(false);
        }}
      />

      <DeviceDetailDialog
        open={detailDevice !== null}
        onOpenChange={(open) => !open && setDetailDevice(null)}
        device={detailDevice}
      />
    </DetailPageLayout>
  );
}
