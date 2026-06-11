import type { ColumnDef } from '@tanstack/react-table';
import { TableRowActions } from '@/components/common/TableRowActions';
import { Badge } from '@/components/ui/badge';
import type { Device } from '../types/deviceTypes';

interface DeviceColumnsDeps {
  farmName: (farmId: string) => string;
  onAssign: (deviceId: string) => void;
  onEdit: (device: Device) => void;
  onDelete: (id: string) => void;
}

export function createDeviceColumns({
  farmName,
  onAssign,
  onEdit,
  onDelete,
}: DeviceColumnsDeps): ColumnDef<Device>[] {
  return [
    {
      accessorKey: 'deviceCode',
      header: 'Cihaz Kodu',
      cell: ({ row }) => <span className="font-medium">{row.original.deviceCode}</span>,
    },
    {
      accessorKey: 'farmId',
      header: 'Çiftlik',
      cell: ({ row }) => farmName(row.original.farmId),
    },
    {
      accessorKey: 'firmwareVersion',
      header: 'Firmware',
      cell: ({ row }) => row.original.firmwareVersion || '-',
    },
    {
      accessorKey: 'status',
      header: 'Durum',
      cell: ({ row }) => (
        <Badge variant={row.original.status === 'online' ? 'default' : 'secondary'}>
          {row.original.status}
        </Badge>
      ),
    },
    {
      accessorKey: 'lastSeenAt',
      header: 'Son Görülme',
      cell: ({ row }) =>
        row.original.lastSeenAt
          ? new Date(row.original.lastSeenAt).toLocaleString('tr-TR')
          : '-',
    },
    {
      id: 'actions',
      header: 'İşlemler',
      cell: ({ row }) => (
        <TableRowActions
          onAssign={() => onAssign(row.original._id)}
          onEdit={() => onEdit(row.original)}
          onDelete={() => onDelete(row.original._id)}
        />
      ),
    },
  ];
}
