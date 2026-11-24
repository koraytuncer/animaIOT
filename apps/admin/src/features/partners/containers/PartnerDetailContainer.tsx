import { useState } from 'react';
import { NO_PERMISSION_HINT, usePermission } from '@/hooks/usePermission';
import { useParams } from 'react-router-dom';
import { CheckCircle, Link2, Unlink } from 'lucide-react';
import {
  Button,
  ConfirmDialog,
  DataTable,
  Skeleton,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@repo/ui';
import { PartnerStatus } from '@repo/types';
import { DetailPageLayout } from '@/components/common/DetailPageLayout';
import { PartnerInfoCard } from '../components/PartnerInfoCard';
import { AssignDevicesSheet } from '../components/AssignDevicesSheet';
import { createDeviceColumns } from '@/features/devices/components/DeviceColumns';
import { DeviceDetailDialog } from '@/features/devices/components/DeviceDetailDialog';
import { useUnassignedDevices, useUnassignDeviceFromPartner } from '@/features/devices/hooks/useDevices';
import type { AdminDevice } from '@/features/devices/types/deviceTypes';
import {
  useApprovePartner,
  useAssignDevicesToPartner,
  usePartnerDetail,
} from '../hooks/usePartners';
import { ROUTES } from '@/routes/paths';

export function PartnerDetailContainer() {
  const { id = '' } = useParams<{ id: string }>();
  const { data, isLoading } = usePartnerDetail(id);
  const { data: unassignedDevices = [] } = useUnassignedDevices();
  const approvePartner = useApprovePartner();
  const { canManage } = usePermission();
  const assignDevices = useAssignDevicesToPartner();
  const unassignDevice = useUnassignDeviceFromPartner();
  const [assignOpen, setAssignOpen] = useState(false);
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

  const { partner, devices } = data;

  const deviceColumns = createDeviceColumns({
    onDetail: setDetailDevice,
    onUnassign: canManage ? (device) => setUnassignTarget(device) : undefined,
    showPartnerColumn: false,
  });

  return (
    <DetailPageLayout
      title="Partner Detayı"
      backTo={ROUTES.partners}
      sidebar={
        <>
          <PartnerInfoCard partner={partner} />
          {partner.status === PartnerStatus.Pending && (
            <Button
              className="w-full gap-2"
              disabled={approvePartner.isPending || !canManage}
              title={!canManage ? NO_PERMISSION_HINT : undefined}
              onClick={() => approvePartner.mutate(id)}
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
        </TabsList>

        {/* Atanan cihazlar */}
        <TabsContent value="devices">
          <DataTable
            columns={deviceColumns}
            data={devices}
            enableSelection
            emptyMessage="Bu partnerya henüz cihaz atanmadı."
            searchPlaceholder="Cihaz ara..."
            toolbarActions={
              partner.status === PartnerStatus.Active ? (
                <Button
                  className="gap-2"
                  onClick={() => setAssignOpen(true)}
                  disabled={!canManage}
                  title={!canManage ? NO_PERMISSION_HINT : undefined}
                >
                  <Link2 className="h-4 w-4" />
                  Cihaz Ata
                </Button>
              ) : undefined
            }
            bulkActions={!canManage ? undefined : (rows, clearSelection) => (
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
            ? `${unassignTarget.deviceCode} cihazının ${partner.name} partnersından atamasını kaldırmak istiyor musunuz?`
            : ''
        }
        destructive
        confirmLabel="Atamayı kaldır"
        onConfirm={() => {
          if (!unassignTarget) return;
          unassignDevice.mutate(
            { id: unassignTarget._id, partnerId: id },
            { onSuccess: () => setUnassignTarget(null) },
          );
        }}
      />

      <ConfirmDialog
        open={bulkUnassign !== null}
        onOpenChange={(open) => !open && setBulkUnassign(null)}
        title="Seçili cihazların atamasını kaldır"
        description={`${bulkUnassign?.ids.length ?? 0} cihazın ${partner.name} partnersından ataması kaldırılacak.`}
        destructive
        confirmLabel="Atamayı kaldır"
        onConfirm={() => {
          if (!bulkUnassign) return;
          bulkUnassign.ids.forEach((deviceId) =>
            unassignDevice.mutate({ id: deviceId, partnerId: id }),
          );
          bulkUnassign.clear();
          setBulkUnassign(null);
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
