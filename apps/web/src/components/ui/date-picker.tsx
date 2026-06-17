import { CalendarIcon } from 'lucide-react';
import { getDateLocale } from '@/core/i18n/dateLocale';

import { cn } from '@/lib/utils';
import {
  DATE_PLACEHOLDER,
  formatDisplayDate,
  parseApiDate,
  toApiDate,
} from '@/lib/dateFormat';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

interface DatePickerProps {
  value?: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  id?: string;
  className?: string;
}

export function DatePicker({
  value,
  onChange,
  placeholder = DATE_PLACEHOLDER,
  disabled,
  id,
  className,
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
            'h-11 w-full justify-start px-3 font-normal',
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
          locale={getDateLocale()}
          selected={selected}
          onSelect={(date) => onChange(toApiDate(date))}
          defaultMonth={selected}
        />
      </PopoverContent>
    </Popover>
  );
}
