import type { Migration } from '../runner';
import {
  TELEMETRY_GRANULARITY,
  TELEMETRY_META_FIELD,
  TELEMETRY_RETENTION_SECONDS,
  TELEMETRY_TIME_FIELD,
} from '../../modules/telemetry/telemetry.constants';

/**
 * telemetries koleksiyonunu MongoDB Time Series koleksiyonuna cevirir.
 *
 * Time Series in-place donusturulemez; normal koleksiyon varsa dusurulur ve
 * yeniden Time Series olarak olusturulur. DB temizlendigi icin veri kaybi yok.
 * Zaten Time Series ise dokunulmaz (idempotent).
 */
export const telemetryTimeseries: Migration = {
  name: '20260704160000-telemetry-timeseries',
  async up(db) {
    const [info] = await db.listCollections({ name: 'telemetries' }).toArray();

    if (info) {
      if (info.type === 'timeseries') {
        console.log('  → telemetries zaten time series, atlandi');
        return;
      }
      // Normal koleksiyon — Time Series'e donusturmek icin dusur
      await db.collection('telemetries').drop();
      console.log('  → normal telemetries koleksiyonu dusuruldu');
    }

    await db.createCollection('telemetries', {
      timeseries: {
        timeField: TELEMETRY_TIME_FIELD,
        metaField: TELEMETRY_META_FIELD,
        granularity: TELEMETRY_GRANULARITY,
      },
      expireAfterSeconds: TELEMETRY_RETENTION_SECONDS,
    });
    console.log(
      `  → telemetries time series olarak olusturuldu (retention: ${TELEMETRY_RETENTION_SECONDS}s)`,
    );
  },
};
