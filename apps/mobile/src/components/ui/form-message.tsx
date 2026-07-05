import { cn } from '@/lib/utils';
import { Text } from './text';

export function FormMessage({
  className,
  children,
}: {
  className?: string;
  children?: React.ReactNode;
}) {
  if (!children) return null;
  return <Text className={cn('mt-1 text-xs text-destructive', className)}>{children}</Text>;
}
