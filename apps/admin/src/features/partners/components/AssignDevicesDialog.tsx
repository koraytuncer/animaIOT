import { useState } from 'react';
import { Checkbox } from '@repo/ui';
import {
  Button,
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@repo/ui';
import type { AdminDevice } from '@/features/devices/types/deviceTypes';

interface AssignDevicesDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  devices: AdminDevice[];
  loading?: boolean;
  onAssign: (deviceIds: string[]) => void;
}

export function AssignDevicesDialog({
  open,
  onOpenChange,
  devices,
  loading,
  onAssign,
}: AssignDevicesDialogProps) {
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const [prevOpen, setPrevOpen] = useState(open);

  if (open !== prevOpen) {
    setPrevOpen(open);
    if (!open) {
      setSelected(new Set());
    }
  }

  function toggle(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function handleSubmit() {
    onAssign(Array.from(selected));
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[80vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Cihaz Ata</DialogTitle>
        </DialogHeader>
        {devices.length === 0 ? (
          <p className="text-sm text-muted-foreground">Atanabilir cihaz yok.</p>
        ) : (
          <ul className="space-y-2">
            {devices.map((device) => (
              <li key={device._id} className="flex items-center gap-3 rounded-md border p-3">
                <Checkbox
                  checked={selected.has(device._id)}
                  onCheckedChange={() => toggle(device._id)}
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{device.deviceCode}</p>
                  <p className="text-xs text-muted-foreground">{device.firmwareVersion ?? '—'}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
        <DialogFooter>
          <Button
            type="button"
            onClick={handleSubmit}
            disabled={loading || selected.size === 0}
          >
            Ata ({selected.size})
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
