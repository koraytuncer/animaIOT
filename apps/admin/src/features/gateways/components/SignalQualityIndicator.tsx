import { cn } from '@repo/ui';

export function SignalQualityIndicator({ quality }: { quality: number }) {
  const color =
    quality >= 70
      ? 'text-success'
      : quality >= 40
        ? 'text-warning'
        : 'text-destructive';

  return (
    <span className={cn('text-sm font-medium', color)}>
      %{quality}
    </span>
  );
}
