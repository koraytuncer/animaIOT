import { cn } from '@/lib/utils';
import { Text } from './text';

export function Label({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return <Text className={cn('mb-1.5 text-sm font-medium text-foreground', className)}>{children}</Text>;
}
