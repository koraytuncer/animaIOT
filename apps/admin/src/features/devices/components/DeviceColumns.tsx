import type { ColumnDef } from '@tanstack/react-table';
import { TableRowActions } from '@repo/ui';
import type { AdminDevice } from '../types/deviceTypes';
import { DeviceStatusBadge } from './DeviceStatusBadge';

interface DeviceColumnsDeps {
  onDetail?: (device: AdminDevice) => void;
  onEdit?: (device: AdminDevice) => void;
  onDelete?: (id: string) => void;
  onUnassign?: (device: AdminDevice) => void;
}

function firmName(device: AdminDevice): string {
  const ref = device.assignedToFirmId;
  if (!ref) return '—';
  return typeof ref === 'object' ? ref.name : '—';
}

export function createDeviceColumns({
  onDetail,
  onEdit,
  onDelete,
  onUnassign,
}: DeviceColumnsDeps): ColumnDef<AdminDevice>[] {
  return [
    {
      accessorKey: 'deviceCode',
      header: 'Cihaz Kodu',
      cell: ({ row }) => <span className="font-medium">{row.original.deviceCode}</span>,
    },
    {
      accessorKey: 'status',
      header: 'Durum',
      cell: ({ row }) => <DeviceStatusBadge status={row.original.status} />,
    },
    {
      accessorKey: 'firmwareVersion',
      header: 'Firmware',
      cell: ({ row }) => row.original.firmwareVersion ?? '—',
    },
    {
      id: 'profil',
      header: 'Profil',
      cell: ({ row }) => {
        const name = row.original.configProfileId?.profileName;
        console.log('Row Device:', row.original.deviceCode, row.original.configProfileId);
        return name ? (
          <span className="font-medium text-xs">{name}</span>
        ) : (
          <span className="text-muted-foreground/60 text-xs font-normal">Manuel</span>
        );
      },
    },
    {
      id: 'firma',
      header: 'Firma',
      cell: ({ row }) => firmName(row.original),
    },
    {
      id: 'actions',
      header: 'İşlemler',
      meta: { headerClassName: 'text-right', cellClassName: 'text-right' },
      cell: ({ row }) => (
        <TableRowActions
          onDetail={onDetail ? () => onDetail(row.original) : undefined}
          onUnassign={onUnassign ? () => onUnassign(row.original) : undefined}
          onEdit={onEdit ? () => onEdit(row.original) : undefined}
          onDelete={onDelete ? () => onDelete(row.original._id) : undefined}
        />
      ),
    },
  ];
}
