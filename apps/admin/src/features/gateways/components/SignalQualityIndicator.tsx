import { cn } from '@repo/ui';

export function SignalQualityIndicator({ quality }: { quality: number }) {
  const color =
    quality >= 70
      ? 'text-green-600'
      : quality >= 40
        ? 'text-yellow-600'
        : 'text-destructive';

  return (
    <span className={cn('text-sm font-medium', color)}>
      %{quality}
    </span>
  );
}
