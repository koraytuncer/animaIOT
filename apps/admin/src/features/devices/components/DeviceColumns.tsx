import type { ColumnDef } from '@tanstack/react-table';
import { TableRowActions, Badge } from '@repo/ui';
import type { AdminDevice } from '../types/deviceTypes';
import { DeviceStatusBadge } from './DeviceStatusBadge';
import { COLUMN_LABELS } from '@/lib/adminCopy';
import { UPDATE_POLICY_LABEL } from '@/lib/labels';
import { UpdatePolicy, UpdateChannel } from '@repo/types';

interface DeviceColumnsDeps {
  onDetail?: (device: AdminDevice) => void;
  onEdit?: (device: AdminDevice) => void;
  onDelete?: (id: string) => void;
  onUnassign?: (device: AdminDevice) => void;
  /** Partner detay sayfası gibi tek partner bağlamında "Partner" kolonu anlamsızdır — varsayılan true. */
  showPartnerColumn?: boolean;
}

function partnerName(device: AdminDevice): string {
  const ref = device.assignedToPartnerId;
  if (!ref) return '—';
  return typeof ref === 'object' ? ref.name : '—';
}

function farmName(device: AdminDevice): string {
  const ref = device.farmId;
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
  showPartnerColumn = true,
}: DeviceColumnsDeps): ColumnDef<AdminDevice>[] {
  return [
    {
      accessorKey: 'deviceCode',
      header: COLUMN_LABELS.deviceCode,
      cell: ({ row }) => <span className="font-medium">{row.original.deviceCode}</span>,
    },
    {
      accessorKey: 'status',
      header: COLUMN_LABELS.status,
      cell: ({ row }) => <DeviceStatusBadge status={row.original.status} />,
    },
    {
      accessorKey: 'firmwareVersion',
      header: 'Firmware',
      cell: ({ row }) => {
        const d = row.original;
        const version = d.currentFirmwareVersion ?? d.firmwareVersion;
        return version ? (
          <span className="font-mono text-xs font-semibold">{version}</span>
        ) : (
          <span className="text-muted-foreground/60 text-xs">—</span>
        );
      },
    },
    {
      id: 'ota',
      header: 'OTA',
      cell: ({ row }) => {
        const d = row.original;
        const policy = getActiveUpdatePolicy(d);
        const channel = getActiveUpdateChannel(d);
        const isOta = policy === 'ota';

        return (
          <div className="flex items-center gap-1">
            <Badge variant="outline" className={`text-[10px] px-1 py-0 leading-none h-4 ${
              isOta
                ? 'border-success/30 bg-success/10 text-success'
                : policy === 'disabled'
                  ? 'border-destructive/30 bg-destructive/10 text-destructive'
                  : 'border-muted bg-muted text-muted-foreground'
            }`}>
              {UPDATE_POLICY_LABEL[policy as UpdatePolicy] ?? policy}
            </Badge>
            {isOta && (
              <Badge variant="outline" className="text-[10px] px-1 py-0 leading-none h-4 border-info/30 bg-info/10 text-info">
                {channel}
              </Badge>
            )}
          </div>
        );
      },
    },
    {
      id: 'profil',
      header: 'Profil',
      cell: ({ row }) => {
        const name = row.original.configProfileId?.profileName;
        return name ? (
          <span className="font-medium text-xs">{name}</span>
        ) : (
          <span className="text-muted-foreground/60 text-xs font-normal">Manuel</span>
        );
      },
    },
    ...(showPartnerColumn
      ? [
          {
            id: 'partner',
            header: COLUMN_LABELS.partner,
            cell: ({ row }: { row: { original: AdminDevice } }) => partnerName(row.original),
          } satisfies ColumnDef<AdminDevice>,
          {
            id: 'farm',
            header: COLUMN_LABELS.farm,
            cell: ({ row }: { row: { original: AdminDevice } }) => farmName(row.original),
          } satisfies ColumnDef<AdminDevice>,
        ]
      : []),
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
