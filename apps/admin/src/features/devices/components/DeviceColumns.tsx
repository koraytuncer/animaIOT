import type { ColumnDef } from '@tanstack/react-table';
import { TableRowActions, Badge } from '@repo/ui';
import type { AdminDevice } from '../types/deviceTypes';
import { DeviceStatusBadge } from './DeviceStatusBadge';
import { UPDATE_POLICY_LABEL } from '@/lib/labels';
import { UpdatePolicy, UpdateChannel } from '@repo/types';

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

function getActiveUpdatePolicy(device: AdminDevice): string {
  const policy = device.configSource === 'profile'
    ? device.configProfileId?.updatePolicy
    : device.updatePolicy;
  return policy ?? 'manual';
}

function getActiveUpdateChannel(device: AdminDevice): string {
  const channel = device.configSource === 'profile'
    ? device.configProfileId?.updateChannel
    : device.updateChannel;
  return channel ?? 'stable';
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
      header: 'Firmware & OTA',
      cell: ({ row }) => {
        const d = row.original;
        const version = d.currentFirmwareVersion ?? d.firmwareVersion ?? '—';
        const policy = getActiveUpdatePolicy(d);
        const channel = getActiveUpdateChannel(d);

        return (
          <div className="flex flex-col gap-1">
            <span className="font-mono text-xs font-semibold">{version}</span>
            <div className="flex items-center gap-1">
              <Badge variant="outline" className={`text-[10px] px-1 py-0 leading-none h-4 ${
                policy === 'ota' || policy === 'force_ota'
                  ? 'border-green-500/30 bg-green-500/10 text-green-600 dark:text-green-400'
                  : policy === 'disabled'
                    ? 'border-red-500/30 bg-red-500/10 text-red-600 dark:text-red-400'
                    : 'border-muted bg-muted text-muted-foreground'
              }`}>
                {UPDATE_POLICY_LABEL[policy as UpdatePolicy] ?? policy}
              </Badge>
              {(policy === 'ota' || policy === 'force_ota') && (
                <Badge variant="outline" className="text-[10px] px-1 py-0 leading-none h-4 border-blue-500/30 bg-blue-500/10 text-blue-600 dark:text-blue-400">
                  {channel}
                </Badge>
              )}
            </div>
          </div>
        );
      },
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
