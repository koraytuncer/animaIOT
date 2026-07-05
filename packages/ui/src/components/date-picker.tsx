import type { Locale } from 'date-fns';
import { CalendarIcon } from 'lucide-react';

import {
  DATE_PLACEHOLDER,
  formatDisplayDate,
  parseApiDate,
  toApiDate,
} from '../lib/dateFormat';
import { cn } from '../lib/utils';
import { Button } from './button';
import { Calendar } from './calendar';
import { Popover, PopoverContent, PopoverTrigger } from './popover';

interface DatePickerProps {
  value?: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  id?: string;
  className?: string;
  locale?: Locale;
}

export function DatePicker({
  value,
  onChange,
  placeholder = DATE_PLACEHOLDER,
  disabled,
  id,
  className,
  locale,
}: DatePickerProps) {
  const selected = parseApiDate(value);
  const label = formatDisplayDate(value);

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          id={id}
          type="button"
          variant="outline"
          disabled={disabled}
          className={cn(
            'h-10 w-full justify-start px-3 font-normal',
            !label && 'text-muted-foreground',
            className,
          )}
        >
          <CalendarIcon className="mr-2 h-4 w-4 shrink-0" />
          {label || placeholder}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar
          mode="single"
          locale={locale}
          selected={selected}
          onSelect={(date) => onChange(toApiDate(date))}
          defaultMonth={selected}
        />
      </PopoverContent>
    </Popover>
  );
}
