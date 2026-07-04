/**
 * Telemetry Time Series koleksiyonu ayarlari.
 *
 * telemetries koleksiyonu MongoDB Time Series olarak olusturulur:
 * - timeField: her olcumun zaman damgasi
 * - metaField: cihaz kimligi (meta) — ayni cihazin olcumleri birlikte gruplanir/sikistirilir
 * - granularity: olcum sikligina gore depolama optimizasyonu
 *
 * Retention: expireAfterSeconds ile eski olcumler otomatik silinir.
 * Varsayilan 2 yil — urun/regulasyon ihtiyacina gore ayarlanabilir.
 */
export const TELEMETRY_TIME_FIELD = 'timestamp';
export const TELEMETRY_META_FIELD = 'deviceId';
export const TELEMETRY_GRANULARITY = 'seconds' as const;

/** 2 yil (gun * saat * dakika * saniye) */
export const TELEMETRY_RETENTION_SECONDS = 730 * 24 * 60 * 60;
