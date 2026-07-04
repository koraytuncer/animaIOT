import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { DataTable, PageHeader, Skeleton } from '@repo/ui';
import { usePartnerDevices } from '../hooks/usePartnerDevices';
import { createPartnerDeviceColumns } from '../components/PartnerDeviceColumns';
import { partnerDeviceDetailPath } from '@/routes/paths';

export function PartnerDevicesContainer() {
  const { t } = useTranslation('partner');
  const navigate = useNavigate();
  const { data: devices = [], isLoading, isError } = usePartnerDevices();

  const columns = useMemo(
    () =>
      createPartnerDeviceColumns({
        t,
        onDetail: (id) => navigate(partnerDeviceDetailPath(id)),
      }),
    [t, navigate],
  );

  return (
    <div className="p-4 lg:p-6">
      <PageHeader title={t('devices.title')} description={t('devices.subtitle')} />
      {isLoading ? (
        <Skeleton className="h-64 w-full" />
      ) : isError ? (
        <p className="text-destructive">{t('common:status.unexpectedError')}</p>
      ) : (
        <DataTable columns={columns} data={devices} emptyMessage={t('devices.noDevices')} />
      )}
    </div>
  );
}
