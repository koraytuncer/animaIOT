import { Badge, cn } from '@repo/ui';
import type { FirmwareVersion } from '@/features/firmware/types/firmwareTypes';
import { CHANNEL_LABELS } from './rollout-wizard.constants';

export function RolloutFirmwareCard({ fw, selected, onSelect }: {
  fw: FirmwareVersion;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={cn(
        'w-full rounded-xl border p-4 text-left transition-all hover:bg-accent',
        selected ? 'border-primary bg-primary/5 ring-1 ring-primary' : 'border-border',
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-mono font-semibold text-sm">{fw.version}</span>
            <Badge variant="outline" className="text-[10px] px-1.5 py-0">
              {CHANNEL_LABELS[fw.channel] ?? fw.channel}
            </Badge>
          </div>
          <p className="mt-0.5 text-xs text-muted-foreground">{fw.hardwareType}</p>
          {fw.releaseNote && (
            <p className="mt-1.5 text-xs text-muted-foreground/80 line-clamp-2">{fw.releaseNote}</p>
          )}
        </div>
        <div className={cn(
          'mt-0.5 size-4 shrink-0 rounded-full border-2 transition-all',
          selected ? 'border-primary bg-primary' : 'border-muted-foreground/40',
        )} />
      </div>
    </button>
  );
}
