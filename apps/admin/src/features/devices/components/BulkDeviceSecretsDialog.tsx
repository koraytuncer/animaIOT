import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@repo/ui';

interface BulkDeviceSecretsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  secrets: { deviceCode: string; deviceSecret: string }[];
}

export function BulkDeviceSecretsDialog({
  open,
  onOpenChange,
  secrets,
}: BulkDeviceSecretsDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Cihaz Secret&apos;ları</DialogTitle>
          <DialogDescription>
            Bu secret&apos;lar yalnızca bir kez gösterilir. Lütfen güvenli bir yere kaydedin.
          </DialogDescription>
        </DialogHeader>
        <div className="max-h-80 space-y-2 overflow-y-auto rounded-md border p-3 font-mono text-xs">
          {secrets.map((item) => (
            <div key={item.deviceCode} className="border-b border-border/60 pb-2 last:border-0">
              <div className="font-semibold">{item.deviceCode}</div>
              <div className="break-all text-muted-foreground">{item.deviceSecret}</div>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
