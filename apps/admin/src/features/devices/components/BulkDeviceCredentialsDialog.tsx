import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@repo/ui';

export interface DeviceIssuedCredential {
  deviceCode: string;
  deviceSecret: string;
  pairingCode: string;
}

interface BulkDeviceCredentialsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  credentials: DeviceIssuedCredential[];
}

export function BulkDeviceCredentialsDialog({
  open,
  onOpenChange,
  credentials,
}: BulkDeviceCredentialsDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Cihaz Kimlik Bilgileri</DialogTitle>
          <DialogDescription>
            Bu bilgiler yalnızca bir kez gösterilir. Aktivasyon kodunu etikete/kutuya yazın;
            device secret yalnızca firmware kurulumu içindir.
          </DialogDescription>
        </DialogHeader>
        <div className="max-h-80 space-y-3 overflow-y-auto rounded-md border p-3 text-xs">
          {credentials.map((item) => (
            <div key={item.deviceCode} className="space-y-1 border-b border-border/60 pb-3 last:border-0">
              <div className="font-mono font-semibold">{item.deviceCode}</div>
              <div>
                <span className="text-muted-foreground">Aktivasyon: </span>
                <span className="font-mono font-semibold tracking-widest">{item.pairingCode}</span>
              </div>
              <div className="break-all text-muted-foreground">
                <span className="text-muted-foreground">Device secret: </span>
                {item.deviceSecret}
              </div>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
