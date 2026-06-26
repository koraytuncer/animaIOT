/**
 * Formats a date string or Date object into a readable date and time format (e.g., DD.MM.YYYY HH:MM).
 */
export function formatDateTime(value: string | Date | number): string {
  if (!value) return '—';
  const date = typeof value === 'string' || typeof value === 'number' ? new Date(value) : value;
  return date.toLocaleString('tr-TR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Formats a date string or Date object into a readable date format (e.g., DD.MM.YYYY).
 */
export function formatDate(value: string | Date | number): string {
  if (!value) return '—';
  const date = typeof value === 'string' || typeof value === 'number' ? new Date(value) : value;
  return date.toLocaleDateString('tr-TR');
}
