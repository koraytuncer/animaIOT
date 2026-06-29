import type { ColumnDef } from '@tanstack/react-table';
import { Button, TableRowActions, Badge } from '@repo/ui';
import type { FirmwareVersion } from '../types/firmwareTypes';
import { formatDateTime } from '@/lib/date';
import { Rocket } from 'lucide-react';

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

const CHANNEL_STYLE: Record<string, string> = {
  stable: 'border-green-500/30 bg-green-500/10 text-green-600 dark:text-green-400',
  beta: 'border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400',
  dev: 'border-blue-500/30 bg-blue-500/10 text-blue-600 dark:text-blue-400',
};

interface FirmwareColumnsDeps {
  onDetail?: (fw: FirmwareVersion) => void;
  onDelete?: (id: string) => void;
  onDeploy?: (fw: FirmwareVersion) => void;
}

export function createFirmwareColumns({
  onDetail,
  onDelete,
  onDeploy,
}: FirmwareColumnsDeps): ColumnDef<FirmwareVersion>[] {
  return [
    {
      accessorKey: 'version',
      header: 'Versiyon',
      cell: ({ row }) => <span className="font-medium font-mono">{row.original.version}</span>,
    },
    {
      accessorKey: 'channel',
      header: 'Kanal',
      cell: ({ row }) => {
        const ch = row.original.channel ?? 'stable';
        return (
          <Badge variant="outline" className={`text-[11px] capitalize ${CHANNEL_STYLE[ch] ?? ''}`}>
            {ch}
          </Badge>
        );
      },
    },
    {
      accessorKey: 'hardwareType',
      header: 'Donanım Tipi',
    },
    {
      accessorKey: 'fileName',
      header: 'Dosya',
      cell: ({ row }) => (
        <span className="max-w-40 truncate text-xs text-muted-foreground block">{row.original.fileName}</span>
      ),
    },
    {
      accessorKey: 'fileSize',
      header: 'Boyut',
      cell: ({ row }) => formatFileSize(row.original.fileSize),
    },
    {
      accessorKey: 'createdAt',
      header: 'Yüklenme',
      cell: ({ row }) => formatDateTime(row.original.createdAt),
    },
    {
      id: 'actions',
      header: 'İşlemler',
      meta: { headerClassName: 'text-right', cellClassName: 'text-right' },
      cell: ({ row }) => (
        <div className="flex items-center justify-end gap-2">
          {onDeploy && (
            <Button
              variant="outline"
              size="sm"
              className="h-7 gap-1 text-xs text-primary border-primary/30 hover:bg-primary/10"
              onClick={() => onDeploy(row.original)}
            >
              <Rocket className="size-3" />
              Dağıt
            </Button>
          )}
          <TableRowActions
            onDetail={onDetail ? () => onDetail(row.original) : undefined}
            onDelete={onDelete ? () => onDelete(row.original._id) : undefined}
          />
        </div>
      ),
    },
  ];
}

