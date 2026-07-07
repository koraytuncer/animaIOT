import i18n from '@/i18n';

/** ISO tarihi göreceli metne çevirir. */
export function timeAgo(isoDate: string): string {
  const diff = Date.now() - new Date(isoDate).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return i18n.t('common:time.justNow');
  if (minutes < 60) return i18n.t('common:time.minutesAgo', { count: minutes });
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return i18n.t('common:time.hoursAgo', { count: hours });
  return i18n.t('common:time.daysAgo', { count: Math.floor(hours / 24) });
}

/** Batarya seviyesine göre semantik renk sınıfları. */
export function batteryStyle(battery: number): { bar: string; text: string } {
  if (battery <= 20) return { bar: 'bg-destructive', text: 'text-destructive' };
  if (battery <= 50) return { bar: 'bg-warning', text: 'text-warning' };
  return { bar: 'bg-success', text: 'text-success' };
}

/** Tarih formatı — locale'e göre kısa gösterim. */
export function formatDate(iso?: string): string {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString(i18n.language);
}
