import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Building2, CheckCircle, Link2, RefreshCw } from 'lucide-react';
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
} from '@repo/ui';
import { FirmaStatus } from '@repo/types';
import { FirmConfigTemplateForm } from '../components/FirmConfigTemplateForm';
import { FirmaStatusBadge } from '../components/FirmaStatusBadge';
import { AssignDevicesSheet } from '../components/AssignDevicesSheet';
import { UnassignDeviceDialog } from '../components/UnassignDeviceDialog';
import { createDeviceColumns } from '@/features/devices/components/DeviceColumns';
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
import { ROUTES, deviceDetailPath } from '@/routes/paths';

export function FirmDetailContainer() {
  const { id = '' } = useParams<{ id: string }>();
  const navigate = useNavigate();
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

  if (isLoading) {
    return (
      <div className="space-y-6 p-6 lg:p-8">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }
  if (!data) return null;

  const { firma, devices } = data;

  const infoRows = [
    { label: 'E-posta', value: firma.email },
    { label: 'Telefon', value: firma.phone },
    { label: 'Yetkili', value: firma.contactName },
    { label: 'Vergi No', value: firma.taxNumber },
    { label: 'Vergi Dairesi', value: firma.taxOffice },
    { label: 'Şehir', value: firma.city },
  ];

  const deviceColumns = createDeviceColumns({
    onDetail: (deviceId) => navigate(deviceDetailPath(deviceId)),
    onUnassign: (device) => setUnassignTarget(device),
  });

  return (
    <div className="space-y-6 p-6 lg:p-8">
      {/* Üst başlık şeridi */}
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => navigate(ROUTES.firms)}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div className="flex size-11 items-center justify-center rounded-md bg-muted">
          <Building2 className="size-5 text-muted-foreground" />
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="truncate text-xl font-semibold">{firma.name}</h1>
            <FirmaStatusBadge status={firma.status} />
          </div>
          <p className="truncate text-sm text-muted-foreground">{firma.email}</p>
        </div>
        <div className="ml-auto flex flex-wrap gap-2">
          {firma.status === FirmaStatus.Pending && (
            <Button
              size="sm"
              className="gap-2"
              disabled={approveFirm.isPending}
              onClick={() => approveFirm.mutate(id)}
            >
              <CheckCircle className="h-4 w-4" />
              Onayla
            </Button>
          )}
        </div>
      </div>

      {/* Firma bilgileri — yatay grid */}
      <Card>
        <CardContent className="grid gap-x-6 gap-y-4 py-5 sm:grid-cols-2 lg:grid-cols-3">
          {infoRows.map((row) => (
            <div key={row.label} className="space-y-0.5">
              <p className="text-xs text-muted-foreground">{row.label}</p>
              <p className="text-sm font-medium">{row.value || '—'}</p>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* 1) Cihazlar — en başta */}
      <section className="space-y-3">
        <h2 className="text-base font-semibold">Atanan Cihazlar</h2>
        <DataTable
          columns={deviceColumns}
          data={devices}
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
        />
      </section>

      {/* 2) API & Webhook */}
      <section className="space-y-3">
        <h2 className="text-base font-semibold">API & Webhook</h2>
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
      </section>

      {/* 3) Cihaz Config Şablonu */}
      <section className="space-y-3">
        <h2 className="text-base font-semibold">Cihaz Config Şablonu</h2>
        <FirmConfigTemplateForm
          defaults={firma.deviceDefaults}
          loading={updateConfig.isPending}
          onSubmit={(input) => updateConfig.mutate({ id, input })}
        />
      </section>

      <AssignDevicesSheet
        open={assignOpen}
        onOpenChange={setAssignOpen}
        devices={unassignedDevices}
        loading={assignDevices.isPending}
        onAssign={(deviceIds) =>
          assignDevices.mutate({ id, deviceIds }, { onSuccess: () => setAssignOpen(false) })
        }
      />

      <UnassignDeviceDialog
        open={unassignTarget !== null}
        onOpenChange={(open) => !open && setUnassignTarget(null)}
        deviceCode={unassignTarget?.deviceCode}
        loading={unassignDevice.isPending}
        onConfirm={(reason) => {
          if (!unassignTarget) return;
          unassignDevice.mutate(
            { id: unassignTarget._id, reason, firmId: id },
            { onSuccess: () => setUnassignTarget(null) },
          );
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
    </div>
  );
}
