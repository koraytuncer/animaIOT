import { format, isValid, parseISO } from 'date-fns';

export const DATE_DISPLAY_FORMAT = 'dd/MM/yyyy';
export const DATE_PLACEHOLDER = 'gg/aa/yyyy';

export function parseApiDate(value?: string): Date | undefined {
  if (!value) return undefined;
  const date = parseISO(value.length === 10 ? `${value}T00:00:00` : value);
  return isValid(date) ? date : undefined;
}

export function toApiDate(date?: Date): string {
  if (!date || !isValid(date)) return '';
  return format(date, 'yyyy-MM-dd');
}

export function formatDisplayDate(value?: string): string {
  const date = parseApiDate(value);
  if (!date) return '';
  return format(date, DATE_DISPLAY_FORMAT);
}
