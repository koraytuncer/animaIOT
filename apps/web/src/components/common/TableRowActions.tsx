import type { ReactNode } from 'react';
import { Link2, Pencil, Trash2, Unlink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

interface TableRowActionsProps {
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
          size="sm"
          onClick={onClick}
          className={destructive ? 'text-destructive hover:text-destructive' : undefined}
        >
          {icon}
          {label}
        </Button>
      </TooltipTrigger>
      <TooltipContent>{tooltip}</TooltipContent>
    </Tooltip>
  );
}

export function TableRowActions({ onEdit, onDelete, onAssign, onUnassign }: TableRowActionsProps) {
  return (
    <div className="flex justify-end gap-2">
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
          label="Atamayı Kaldır"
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
