import type { ColumnDef } from '@tanstack/react-table';
import { TableRowActions } from '@/components/common/TableRowActions';
import { Badge } from '@/components/ui/badge';
import { DeviceStatusBadge } from './DeviceStatusBadge';
import type { Device } from '../types/deviceTypes';

export interface DeviceAssignmentInfo {
  assignmentId: string;
  animalLabel: string;
}

interface DeviceColumnsDeps {
  farmName: (farmId: string) => string;
  activeAssignment: (deviceId: string) => DeviceAssignmentInfo | null;
  onAssign: (deviceId: string) => void;
  onUnassign: (assignmentId: string) => void;
  onDelete: (id: string) => void;
}

const actionsMeta = {
  headerClassName: 'text-right',
  cellClassName: 'text-right',
} as const;

export function createDeviceColumns({
  farmName,
  activeAssignment,
  onAssign,
  onUnassign,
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
      id: 'assignment',
      header: 'Atanan Hayvan',
      cell: ({ row }) => {
        const assignment = activeAssignment(row.original._id);
        return assignment ? (
          <Badge>{assignment.animalLabel}</Badge>
        ) : (
          <Badge variant="outline">Atanmamış</Badge>
        );
      },
    },
    {
      accessorKey: 'firmwareVersion',
      header: 'Firmware',
      cell: ({ row }) => row.original.firmwareVersion || '-',
    },
    {
      accessorKey: 'status',
      header: 'Durum',
      cell: ({ row }) => <DeviceStatusBadge status={row.original.status} />,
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
      meta: actionsMeta,
      cell: ({ row }) => {
        const assignment = activeAssignment(row.original._id);
        return (
          <TableRowActions
            onAssign={assignment ? undefined : () => onAssign(row.original._id)}
            onUnassign={
              assignment ? () => onUnassign(assignment.assignmentId) : undefined
            }
            onDelete={
              assignment ? undefined : () => onDelete(row.original._id)
            }
          />
        );
      },
    },
  ];
}
