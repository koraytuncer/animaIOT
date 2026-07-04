import { Info } from 'lucide-react';
import type { ReactNode } from 'react';
import { FormLabel } from '../form';
import { Tooltip, TooltipContent, TooltipTrigger } from '../tooltip';

interface FieldLabelProps {
  children: ReactNode;
  hint: ReactNode;
}

/** FormLabel + hover'da açıklama gösteren info ikonu — karmaşık formlarda alan anlamını açıklamak için. */
export function FieldLabel({ children, hint }: FieldLabelProps) {
  return (
    <FormLabel className="flex items-center gap-1.5">
      {children}
      <Tooltip>
        <TooltipTrigger asChild>
          <Info className="size-3 shrink-0 cursor-help text-muted-foreground" />
        </TooltipTrigger>
        <TooltipContent className="max-w-xs text-sm">{hint}</TooltipContent>
      </Tooltip>
    </FormLabel>
  );
}
