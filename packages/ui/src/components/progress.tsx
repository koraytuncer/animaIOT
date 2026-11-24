import * as React from 'react';

import { cn } from '../lib/utils';

/**
 * Yerel `<progress>` öğesi üzerine kurulu ilerleme çubuğu.
 * Dinamik genişlik için inline style gerekmez (değer `value`/`max` ile verilir) ve
 * ekran okuyucular ilerlemeyi kendiliğinden duyurur.
 */
function Progress({ className, max = 100, ...props }: React.ComponentProps<'progress'>) {
  return (
    <progress
      data-slot="progress"
      max={max}
      className={cn(
        'h-1.5 w-full appearance-none overflow-hidden rounded-full bg-muted',
        '[&::-webkit-progress-bar]:bg-muted',
        '[&::-webkit-progress-value]:rounded-full [&::-webkit-progress-value]:bg-primary [&::-webkit-progress-value]:transition-all',
        '[&::-moz-progress-bar]:rounded-full [&::-moz-progress-bar]:bg-primary',
        className,
      )}
      {...props}
    />
  );
}

export { Progress };
