import type { ColumnDef } from '@tanstack/react-table';
import type { TFunction } from 'i18next';
import { TableRowActions } from '@repo/ui';
import type { PartnerDevice } from '../types/partnerDeviceTypes';
import { PartnerDeviceStatusBadge } from './PartnerDeviceStatusBadge';

interface PartnerDeviceColumnsDeps {
  t: TFunction;
  onDetail: (id: string) => void;
}

export function createPartnerDeviceColumns({
  t,
  onDetail,
}: PartnerDeviceColumnsDeps): ColumnDef<PartnerDevice>[] {
  return [
    {
      accessorKey: 'deviceCode',
      header: t('devices.deviceCode'),
      cell: ({ row }) => <span className="font-medium">{row.original.deviceCode}</span>,
    },
    {
      accessorKey: 'status',
      header: t('devices.status'),
      cell: ({ row }) => <PartnerDeviceStatusBadge status={row.original.status} />,
    },
    {
      accessorKey: 'protocol',
      header: t('devices.protocol'),
      cell: ({ row }) => (
        <span className="uppercase text-muted-foreground">{row.original.protocol ?? '—'}</span>
      ),
    },
    {
      accessorKey: 'firmwareVersion',
      header: t('devices.firmware'),
      cell: ({ row }) => row.original.firmwareVersion ?? '—',
    },
    {
      accessorKey: 'lastSeenAt',
      header: t('devices.lastSeen'),
      cell: ({ row }) =>
        row.original.lastSeenAt
          ? new Date(row.original.lastSeenAt).toLocaleString()
          : '—',
    },
    {
      id: 'actions',
      header: '',
      cell: ({ row }) => <TableRowActions onDetail={() => onDetail(row.original._id)} />,
    },
  ];
}
