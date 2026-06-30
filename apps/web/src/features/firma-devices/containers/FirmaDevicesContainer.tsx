import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { DataTable, PageHeader, Skeleton } from '@repo/ui';
import { useFirmaDevices } from '../hooks/useFirmaDevices';
import { createFirmaDeviceColumns } from '../components/FirmaDeviceColumns';
import { firmaDeviceDetailPath } from '@/routes/paths';

export function FirmaDevicesContainer() {
  const { t } = useTranslation('firma');
  const navigate = useNavigate();
  const { data: devices = [], isLoading, isError } = useFirmaDevices();

  const columns = useMemo(
    () =>
      createFirmaDeviceColumns({
        t,
        onDetail: (id) => navigate(firmaDeviceDetailPath(id)),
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
