import i18n from '@/core/i18n';

/** ISO tarihi göreceli metne çevirir — dil değişimine otomatik uyar. */
export function timeAgo(isoDate: string): string {
  const diff = Date.now() - new Date(isoDate).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return i18n.t('common:time.justNow');
  if (minutes < 60) return i18n.t('common:time.minutesAgo', { count: minutes });
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return i18n.t('common:time.hoursAgo', { count: hours });
  return i18n.t('common:time.daysAgo', { count: Math.floor(hours / 24) });
}

/** Batarya seviyesine göre bar ve metin renk sınıfları. */
export function batteryStyle(battery: number): { bar: string; text: string } {
  if (battery <= 20) return { bar: 'bg-destructive', text: 'text-destructive' };
  if (battery <= 50) return { bar: 'bg-yellow-500', text: 'text-yellow-600' };
  return { bar: 'bg-green-500', text: 'text-green-600' };
}
