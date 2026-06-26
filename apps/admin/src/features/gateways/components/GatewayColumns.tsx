import type { ColumnDef } from '@tanstack/react-table';
import { TableRowActions } from '@repo/ui';
import type { Gateway } from '../types/gatewayTypes';
import { GatewayStatusBadge } from './GatewayStatusBadge';
import { SignalQualityIndicator } from './SignalQualityIndicator';

interface GatewayColumnsDeps {
  onDetail?: (gw: Gateway) => void;
  onEdit?: (gw: Gateway) => void;
  onDelete?: (id: string) => void;
}

export function createGatewayColumns({
  onDetail,
  onEdit,
  onDelete,
}: GatewayColumnsDeps): ColumnDef<Gateway>[] {
  return [
    {
      accessorKey: 'gatewayCode',
      header: 'Gateway Kodu',
      cell: ({ row }) => <span className="font-medium">{row.original.gatewayCode}</span>,
    },
    {
      accessorKey: 'name',
      header: 'Ad',
    },
    {
      accessorKey: 'status',
      header: 'Durum',
      cell: ({ row }) => <GatewayStatusBadge status={row.original.status} />,
    },
    {
      accessorKey: 'signalQuality',
      header: 'Sinyal',
      cell: ({ row }) => <SignalQualityIndicator quality={row.original.signalQuality} />,
    },
    {
      accessorKey: 'frequency',
      header: 'Frekans (MHz)',
      cell: ({ row }) => `${row.original.frequency} MHz`,
    },
    {
      accessorKey: 'connectedDeviceCount',
      header: 'Bağlı Cihaz',
    },
    {
      id: 'actions',
      header: 'İşlemler',
      meta: { headerClassName: 'text-right', cellClassName: 'text-right' },
      cell: ({ row }) => (
        <TableRowActions
          onDetail={onDetail ? () => onDetail(row.original) : undefined}
          onEdit={onEdit ? () => onEdit(row.original) : undefined}
          onDelete={onDelete ? () => onDelete(row.original._id) : undefined}
        />
      ),
    },
  ];
}
