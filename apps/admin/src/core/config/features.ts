/**
 * Cihaz simülatörü ekranı yalnızca geliştirme ortamında (ya da `VITE_ENABLE_SIMULATOR=true`
 * ile açıkça istenirse) derlemeye girer. Ekran, API dışındaki ayrı bir kontrol sunucusuna
 * admin token'ını iletir ve `VITE_` ile başlayan her değişken yayınlanan pakete gömülür —
 * production'da kapalı kalmalıdır. Değer `vite.config.ts` içindeki `define` ile belirlenir.
 */
export const SIMULATOR_ENABLED: boolean = __SIMULATOR_ENABLED__;
