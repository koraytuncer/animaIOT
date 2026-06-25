import { useState } from 'react';
import { UnassignReason } from '@repo/types';
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@repo/ui';
import { UNASSIGN_REASON_LABEL } from '@/lib/labels';

interface UnassignDeviceDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  deviceCode?: string;
  loading?: boolean;
  onConfirm: (reason: UnassignReason) => void;
}

const REASON_OPTIONS = Object.values(UnassignReason);

export function UnassignDeviceDialog({
  open,
  onOpenChange,
  deviceCode,
  loading,
  onConfirm,
}: UnassignDeviceDialogProps) {
  const [reason, setReason] = useState<UnassignReason | ''>('');

  function handleOpenChange(next: boolean) {
    if (!next) setReason('');
    onOpenChange(next);
  }

  function handleConfirm() {
    if (!reason) return;
    onConfirm(reason);
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Atamayı kaldır</DialogTitle>
          <DialogDescription>
            {deviceCode
              ? `${deviceCode} cihazının firma atamasını kaldırmak üzeresiniz. Lütfen nedenini seçin.`
              : 'Cihazın firma atamasını kaldırmak üzeresiniz. Lütfen nedenini seçin.'}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-2 py-2">
          <Label htmlFor="unassign-reason">Kaldırma nedeni</Label>
          <Select
            value={reason}
            onValueChange={(value) => setReason(value as UnassignReason)}
          >
            <SelectTrigger id="unassign-reason">
              <SelectValue placeholder="Neden seçin" />
            </SelectTrigger>
            <SelectContent>
              {REASON_OPTIONS.map((option) => (
                <SelectItem key={option} value={option}>
                  {UNASSIGN_REASON_LABEL[option]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => handleOpenChange(false)} disabled={loading}>
            İptal
          </Button>
          <Button onClick={handleConfirm} disabled={!reason || loading}>
            Atamayı kaldır
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
