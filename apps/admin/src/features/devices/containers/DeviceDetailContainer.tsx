import { useNavigate, useParams } from 'react-router-dom';
import {
  Skeleton,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@repo/ui';
import { DetailPageLayout } from '@/components/common/DetailPageLayout';
import { DeviceConfigForm } from '../components/DeviceConfigForm';
import { DeviceFirmwareForm } from '../components/DeviceFirmwareForm';
import { DeviceInfoCard } from '../components/DeviceInfoCard';
import {
  useDeviceDetail,
  useUpdateDeviceConfig,
  useUpdateDeviceFirmware,
} from '../hooks/useDevices';
import { ROUTES, firmDetailPath } from '@/routes/paths';

export function DeviceDetailContainer() {
  const { id = '' } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data, isLoading } = useDeviceDetail(id);
  const updateConfig = useUpdateDeviceConfig();
  const updateFirmware = useUpdateDeviceFirmware();

  if (isLoading) {
    return (
      <div className="space-y-6 p-6 lg:p-8">
        <Skeleton className="h-8 w-48" />
        <div className="flex flex-col gap-6 lg:flex-row">
          <Skeleton className="h-[480px] w-full lg:w-80" />
          <Skeleton className="h-[480px] flex-1" />
        </div>
      </div>
    );
  }
  if (!data) return null;

  const { device, animal } = data;
  const firma = device.assignedToFirmId;

  return (
    <DetailPageLayout
      title="Cihaz Detayı"
      backTo={ROUTES.devices}
      sidebar={
        <DeviceInfoCard
          device={device}
          animal={animal}
          firmaName={firma?.name}
          onFirmaClick={firma ? () => navigate(firmDetailPath(firma._id)) : undefined}
        />
      }
    >
      <Tabs defaultValue="config" className="w-full">
        <TabsList className="mb-4 w-full justify-start">
          <TabsTrigger value="config">Haberleşme</TabsTrigger>
          <TabsTrigger value="firmware">Yazılım</TabsTrigger>
        </TabsList>

        <TabsContent value="config">
          <DeviceConfigForm
            device={device}
            loading={updateConfig.isPending}
            onSubmit={(input) => updateConfig.mutate({ id, input })}
          />
        </TabsContent>

        <TabsContent value="firmware">
          <DeviceFirmwareForm
            currentVersion={device.firmwareVersion}
            loading={updateFirmware.isPending}
            onSubmit={(input) => updateFirmware.mutate({ id, input })}
          />
        </TabsContent>
      </Tabs>
    </DetailPageLayout>
  );
}
