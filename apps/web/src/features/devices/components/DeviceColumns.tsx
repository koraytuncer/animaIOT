import type { ColumnDef } from '@tanstack/react-table';
import { TableRowActions } from '@/components/common/TableRowActions';
import { Badge } from '@/components/ui/badge';
import type { Device } from '../types/deviceTypes';

export interface DeviceAssignmentInfo {
  assignmentId: string;
  animalLabel: string;
}

interface DeviceColumnsDeps {
  farmName: (farmId: string) => string;
  /** Cihazın aktif ataması (yoksa null) — Atama kolonu ve Ata/Kaldır düğmesi buna bakar. */
  activeAssignment: (deviceId: string) => DeviceAssignmentInfo | null;
  onAssign: (deviceId: string) => void;
  onUnassign: (assignmentId: string) => void;
  onEdit: (device: Device) => void;
  onDelete: (id: string) => void;
}

export function createDeviceColumns({
  farmName,
  activeAssignment,
  onAssign,
  onUnassign,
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
      cell: ({ row }) => {
        const assignment = activeAssignment(row.original._id);
        return (
          <TableRowActions
            onAssign={assignment ? undefined : () => onAssign(row.original._id)}
            onUnassign={
              assignment ? () => onUnassign(assignment.assignmentId) : undefined
            }
            onEdit={() => onEdit(row.original)}
            onDelete={() => onDelete(row.original._id)}
          />
        );
      },
    },
  ];
}
