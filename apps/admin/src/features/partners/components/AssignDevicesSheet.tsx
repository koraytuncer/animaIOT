import { useState } from 'react';
import { Search } from 'lucide-react';
import {
  Button,
  Checkbox,
  Input,
  Sheet,
  SheetBody,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@repo/ui';
import { DeviceStatusBadge } from '@/features/devices/components/DeviceStatusBadge';
import { DEVICE_PROTOCOL_LABEL } from '@/lib/labels';
import type { AdminDevice } from '@/features/devices/types/deviceTypes';

interface AssignDevicesSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  devices: AdminDevice[];
  loading?: boolean;
  onAssign: (deviceIds: string[]) => void;
}

export function AssignDevicesSheet({
  open,
  onOpenChange,
  devices,
  loading,
  onAssign,
}: AssignDevicesSheetProps) {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [search, setSearch] = useState('');

  const [prevOpen, setPrevOpen] = useState(open);

  if (open !== prevOpen) {
    setPrevOpen(open);
    if (!open) {
      setSelected(new Set());
      setSearch('');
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

  function toggleAll() {
    if (selected.size === filtered.length) {
      setSelected(new Set());
    } else {
      setSelected(new Set(filtered.map((d) => d._id)));
    }
  }

  const filtered = devices.filter((d) =>
    d.deviceCode.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="inset-y-3 right-3 h-auto gap-0 rounded-md p-0 sm:max-w-xl" side="right">
        <SheetHeader>
          <SheetTitle>Cihaz Ata</SheetTitle>
          <SheetDescription>
            Partner envanterine atanacak, henüz çiftçiye bağlanmamış cihazları seçin.
          </SheetDescription>
        </SheetHeader>

        <SheetBody className="flex flex-col gap-3 py-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Cihaz kodu ara..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>

          {filtered.length > 0 && (
            <div className="flex items-center justify-between border-b pb-2">
              <button
                type="button"
                className="text-xs font-medium text-primary hover:underline"
                onClick={toggleAll}
              >
                {selected.size === filtered.length ? 'Seçimi Kaldır' : 'Tümünü Seç'}
              </button>
              <span className="text-xs text-muted-foreground">
                {selected.size} / {devices.length} seçili
              </span>
            </div>
          )}

          <div className="flex-1">
            {filtered.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">
                {devices.length === 0 ? 'Atanabilir cihaz yok.' : 'Sonuç bulunamadı.'}
              </p>
            ) : (
              <ul className="space-y-1">
                {filtered.map((device) => (
                  <li
                    key={device._id}
                    className="flex cursor-pointer items-center gap-3 rounded-md border px-3 py-3 transition-colors hover:bg-muted/50 data-[selected=true]:border-primary/50 data-[selected=true]:bg-primary/5"
                    data-selected={selected.has(device._id)}
                    onClick={() => toggle(device._id)}
                  >
                    <Checkbox
                      checked={selected.has(device._id)}
                      onCheckedChange={() => toggle(device._id)}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-sm font-medium">{device.deviceCode}</p>
                        <DeviceStatusBadge status={device.status} />
                      </div>
                      <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
                        <span>{DEVICE_PROTOCOL_LABEL[device.protocol]}</span>
                        <span className="text-border">•</span>
                        <span>FW {device.firmwareVersion ?? '—'}</span>
                        <span className="text-border">•</span>
                        <span>{device.intervalSec} sn</span>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </SheetBody>

        <SheetFooter>
          <Button
            className="w-full"
            onClick={() => onAssign(Array.from(selected))}
            disabled={loading || selected.size === 0}
          >
            {loading ? 'Atanıyor…' : `Ata (${selected.size})`}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
