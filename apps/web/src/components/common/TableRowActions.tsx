import type { ReactNode } from 'react';
import { Eye, Link2, Pencil, Trash2, Unlink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

interface TableRowActionsProps {
  onDetail?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  onAssign?: () => void;
  onUnassign?: () => void;
}

function ActionButton({
  label,
  tooltip,
  onClick,
  destructive,
  icon,
}: {
  label: string;
  tooltip: string;
  onClick: () => void;
  destructive?: boolean;
  icon: ReactNode;
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          type="button"
          variant="outline"
          onClick={onClick}
          className={cn(
            'h-10 min-w-[5.75rem] justify-center gap-1.5 px-3',
            destructive && 'text-destructive hover:text-destructive',
          )}
        >
          {icon}
          {label}
        </Button>
      </TooltipTrigger>
      <TooltipContent>{tooltip}</TooltipContent>
    </Tooltip>
  );
}

export function TableRowActions({ onDetail, onEdit, onDelete, onAssign, onUnassign }: TableRowActionsProps) {
  return (
    <div className="flex justify-end gap-2">
      {onDetail && (
        <ActionButton
          label="Detay"
          tooltip="Detay sayfasını aç"
          onClick={onDetail}
          icon={<Eye className="h-4 w-4" />}
        />
      )}
      {onAssign && (
        <ActionButton
          label="Ata"
          tooltip="Hayvana cihaz ata"
          onClick={onAssign}
          icon={<Link2 className="h-4 w-4" />}
        />
      )}
      {onUnassign && (
        <ActionButton
          label="Kaldır"
          tooltip="Cihazın hayvan atamasını sonlandır"
          onClick={onUnassign}
          icon={<Unlink className="h-4 w-4" />}
        />
      )}
      {onEdit && (
        <ActionButton
          label="Düzenle"
          tooltip="Kaydı düzenle"
          onClick={onEdit}
          icon={<Pencil className="h-4 w-4" />}
        />
      )}
      {onDelete && (
        <ActionButton
          label="Sil"
          tooltip="Kaydı sil"
          onClick={onDelete}
          destructive
          icon={<Trash2 className="h-4 w-4" />}
        />
      )}
    </div>
  );
}
