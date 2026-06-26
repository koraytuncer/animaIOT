import type { ColumnDef } from '@tanstack/react-table';
import { TableRowActions } from '@repo/ui';
import type { FirmwareVersion } from '../types/firmwareTypes';
import { formatDateTime } from '@/lib/date';

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

interface FirmwareColumnsDeps {
  onDetail?: (fw: FirmwareVersion) => void;
  onDelete?: (id: string) => void;
}

export function createFirmwareColumns({
  onDetail,
  onDelete,
}: FirmwareColumnsDeps): ColumnDef<FirmwareVersion>[] {
  return [
    {
      accessorKey: 'version',
      header: 'Versiyon',
      cell: ({ row }) => <span className="font-medium font-mono">{row.original.version}</span>,
    },
    {
      accessorKey: 'hardwareType',
      header: 'Donanim Tipi',
    },
    {
      accessorKey: 'fileName',
      header: 'Dosya',
    },
    {
      accessorKey: 'fileSize',
      header: 'Boyut',
      cell: ({ row }) => formatFileSize(row.original.fileSize),
    },
    {
      accessorKey: 'createdAt',
      header: 'Yuklenme',
      cell: ({ row }) => formatDateTime(row.original.createdAt),
    },
    {
      id: 'actions',
      header: 'Islemler',
      meta: { headerClassName: 'text-right', cellClassName: 'text-right' },
      cell: ({ row }) => (
        <TableRowActions
          onDetail={onDetail ? () => onDetail(row.original) : undefined}
          onDelete={onDelete ? () => onDelete(row.original._id) : undefined}
        />
      ),
    },
  ];
}
