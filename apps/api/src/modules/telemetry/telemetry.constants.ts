/**
 * Telemetry Time Series koleksiyonu ayarlari.
 *
 * telemetries koleksiyonu MongoDB Time Series olarak olusturulur:
 * - timeField: her olcumun zaman damgasi
 * - metaField: cihaz kimligi (meta) — ayni cihazin olcumleri birlikte gruplanir/sikistirilir
 * - granularity: olcum sikligina gore depolama optimizasyonu
 *
 * Granularity 'minutes': varsayilan raporlama araligi 3600 sn. 'seconds' ile bir bucket
 * en fazla 1 saat kapsar → bucket basina ~1 olcum (sikistirma kazanci yok). 'minutes'
 * ile bucket 24 saate kadar kapsar. Granularity yalnizca BUYUTULEBILIR (collMod);
 * 'hours' daha sik raporlayan cihazlar icin fazla kaba oldugundan secilmedi.
 *
 * Retention: expireAfterSeconds ile eski olcumler otomatik silinir.
 * Varsayilan 2 yil — urun/regulasyon ihtiyacina gore ayarlanabilir.
 */
export const TELEMETRY_TIME_FIELD = 'timestamp';
export const TELEMETRY_META_FIELD = 'deviceId';
export const TELEMETRY_GRANULARITY = 'minutes' as const;

/** 2 yil (gun * saat * dakika * saniye) */
export const TELEMETRY_RETENTION_SECONDS = 730 * 24 * 60 * 60;

/** Kabul edilen en eski olcum (cihaz cevrimdisi tamponu) — varsayilan 30 gun. */
export const TELEMETRY_MAX_PAST_MS = 30 * 24 * 60 * 60 * 1000;
/** Saat kaymasi toleransi — bundan ileri tarihli olcum reddedilir. */
export const TELEMETRY_MAX_FUTURE_MS = 5 * 60 * 1000;

/** Gecmis sorgularinda tek istekte donen en fazla nokta. */
export const TELEMETRY_HISTORY_MAX_POINTS = 1000;
/** Gecmis sorgusunun kapsayabilecegi en genis aralik. */
export const TELEMETRY_HISTORY_MAX_RANGE_MS = 366 * 24 * 60 * 60 * 1000;
/** from verilmezse varsayilan pencere. */
export const TELEMETRY_HISTORY_DEFAULT_RANGE_MS = 7 * 24 * 60 * 60 * 1000;

/** SSE: proxy idle-timeout'una takilmamak icin bos "ping" olayi araligi. */
export const TELEMETRY_SSE_HEARTBEAT_MS = 25_000;
/** SSE: akis bu sureden sonra kapatilir; istemci yeniden baglanir (JWT + sahiplik yeniden dogrulanir). */
export const TELEMETRY_SSE_MAX_LIFETIME_MS = 15 * 60 * 1000;

/** Fiziksel sensor araliklari — disindaki degerler bozuk olcum sayilir ve reddedilir. */
export const TELEMETRY_METRIC_RANGES = {
  batteryLevel: { min: 0, max: 100 },
  animalActivity: { min: 0, max: 100_000 },
  bodyTemperature: { min: -40, max: 85 },
  heartRate: { min: 0, max: 400 },
  bloodOxygenLevel: { min: 0, max: 100 },
  ruminationActivity: { min: 0, max: 100_000 },
  signalStrength: { min: -200, max: 0 },
} as const;
