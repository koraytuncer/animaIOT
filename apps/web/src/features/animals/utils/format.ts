/** ISO tarihi "12 dk önce" gibi göreceli Türkçe metne çevirir. */
export function timeAgo(isoDate: string): string {
  const diff = Date.now() - new Date(isoDate).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return 'Az önce';
  if (minutes < 60) return `${minutes} dk önce`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} saat önce`;
  return `${Math.floor(hours / 24)} gün önce`;
}

/** Batarya seviyesine göre bar ve metin renk sınıfları. */
export function batteryStyle(battery: number): { bar: string; text: string } {
  if (battery <= 20) return { bar: 'bg-destructive', text: 'text-destructive' };
  if (battery <= 50) return { bar: 'bg-yellow-500', text: 'text-yellow-600' };
  return { bar: 'bg-green-500', text: 'text-green-600' };
}
