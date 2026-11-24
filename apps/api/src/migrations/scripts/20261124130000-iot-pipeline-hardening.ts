import type { Migration } from '../runner';
import {
  TELEMETRY_GRANULARITY,
} from '../../modules/telemetry/telemetry.constants';

const ACTIVE_STATUSES = ['pending', 'in_progress'];
/** webhookdeliveries retention — sema ile ayni deger (30 gun). */
const WEBHOOK_DELIVERY_RETENTION_SECONDS = 30 * 24 * 60 * 60;

/**
 * IoT veri hatti sertlestirmesi — index'ler, veri temizligi ve time-series granularity.
 * Tum adimlar idempotenttir (tekrar calistirilabilir).
 *
 *  1. firmwareupdaterecords / firmwarerollouts: OTA koleksiyonlarinda hic index yoktu
 *     (her /ota/check tam tarama). Cihaz basina tek aktif kayit unique index'i icin once
 *     eski yinelenen aktif kayitlar iptal edilir.
 *  2. alarms: cihaz+tip basina tek aktif alarm (partial unique). Once yinelenen aktif
 *     alarmlarin eskileri cozulmus sayilir.
 *  3. webhookdeliveries: retry isi icin {status, nextAttemptAt}; createdAt TTL (30 gun).
 *     Eski koddan kalan ve retry bilgisi olmayan `pending` teslimatlar `failed` yapilir
 *     (yeni retry isi onlari suremez; sonsuza kadar pending kalirlardi).
 *  4. devices: offline monitoru icin {status, lastSeenAt}.
 *  5. telemetries: time-series granularity seconds → minutes (collMod; yalnizca buyutulebilir).
 */
export const iotPipelineHardening: Migration = {
  name: '20261124130000-iot-pipeline-hardening',
  async up(db) {
    // --- 1. OTA ---------------------------------------------------------------
    const records = db.collection('firmwareupdaterecords');

    // Cihaz basina birden fazla aktif kayit varsa en yenisi kalir, digerleri iptal edilir
    const duplicateDevices = await records
      .aggregate<{ _id: unknown; ids: unknown[] }>([
        { $match: { status: { $in: ACTIVE_STATUSES } } },
        { $sort: { createdAt: -1 } },
        { $group: { _id: '$deviceId', ids: { $push: '$_id' }, count: { $sum: 1 } } },
        { $match: { count: { $gt: 1 } } },
      ])
      .toArray();
    let supersededRecords = 0;
    for (const group of duplicateDevices) {
      const [, ...older] = group.ids;
      const result = await records.updateMany(
        { _id: { $in: older as never[] } },
        {
          $set: {
            status: 'cancelled',
            completedAt: new Date(),
            errorMessage: 'superseded (migration: single active record per device)',
          },
        },
      );
      supersededRecords += result.modifiedCount;
    }

    await records.createIndex({ deviceId: 1, status: 1, createdAt: -1 });
    await records.createIndex({ rolloutId: 1, status: 1 });
    await records.createIndex({ firmwareId: 1, createdAt: -1 });
    await records.createIndex({ status: 1, startedAt: 1 });
    await records.createIndex(
      { deviceId: 1 },
      {
        unique: true,
        partialFilterExpression: { status: { $in: ACTIVE_STATUSES } },
        name: 'deviceId_active_unique',
      },
    );

    const rollouts = db.collection('firmwarerollouts');
    await rollouts.createIndex({ status: 1, scheduleType: 1, scheduledAt: 1 });
    await rollouts.createIndex({ firmwareId: 1, createdAt: -1 });
    await rollouts.createIndex({ createdAt: -1 });
    console.log(
      `  → OTA index'leri olusturuldu (${supersededRecords} yinelenen aktif kayit iptal edildi)`,
    );

    // --- 2. Alarmlar ----------------------------------------------------------
    const alarms = db.collection('alarms');
    const duplicateAlarms = await alarms
      .aggregate<{ _id: unknown; ids: unknown[] }>([
        { $match: { status: 'active' } },
        { $sort: { createdAt: -1 } },
        {
          $group: {
            _id: { deviceId: '$deviceId', type: '$type' },
            ids: { $push: '$_id' },
            count: { $sum: 1 },
          },
        },
        { $match: { count: { $gt: 1 } } },
      ])
      .toArray();
    let resolvedAlarms = 0;
    for (const group of duplicateAlarms) {
      const [, ...older] = group.ids;
      const result = await alarms.updateMany(
        { _id: { $in: older as never[] } },
        { $set: { status: 'resolved', resolvedAt: new Date() } },
      );
      resolvedAlarms += result.modifiedCount;
    }
    await alarms.createIndex(
      { deviceId: 1, type: 1 },
      {
        unique: true,
        partialFilterExpression: { status: 'active' },
        name: 'deviceId_type_active_unique',
      },
    );
    console.log(
      `  → alarms aktif-tekil index'i olusturuldu (${resolvedAlarms} yinelenen aktif alarm cozuldu)`,
    );

    // --- 3. Webhook teslimatlari ----------------------------------------------
    const deliveries = db.collection('webhookdeliveries');
    const stuck = await deliveries.updateMany(
      { status: 'pending', nextAttemptAt: { $exists: false } },
      {
        $set: {
          status: 'failed',
          errorMessage: 'abandoned (migration: delivery predates durable retry)',
        },
      },
    );
    await deliveries.createIndex({ status: 1, nextAttemptAt: 1 });
    await deliveries.createIndex(
      { createdAt: 1 },
      { expireAfterSeconds: WEBHOOK_DELIVERY_RETENTION_SECONDS, name: 'createdAt_ttl' },
    );
    console.log(
      `  → webhookdeliveries retry + TTL index'leri olusturuldu (${stuck.modifiedCount} takili teslimat kapatildi)`,
    );

    // --- 4. Cihazlar ----------------------------------------------------------
    await db.collection('devices').createIndex({ status: 1, lastSeenAt: 1 });
    console.log('  → devices {status, lastSeenAt} index\'i olusturuldu');

    // --- 5. Telemetri granularity ---------------------------------------------
    const [info] = await db.listCollections({ name: 'telemetries' }).toArray();
    const options = (info as { options?: { timeseries?: { granularity?: string } } } | undefined)
      ?.options;
    const current = options?.timeseries?.granularity;
    if (!info || info.type !== 'timeseries') {
      console.log('  → telemetries time series degil, granularity adimi atlandi');
    } else if (current === TELEMETRY_GRANULARITY) {
      console.log(`  → telemetries granularity zaten '${TELEMETRY_GRANULARITY}', atlandi`);
    } else if (current !== 'seconds') {
      // 'hours' → 'minutes' kucultme desteklenmez; ozel bucket ayarlari da elle yonetilir
      console.log(`  → telemetries granularity '${String(current)}', degistirilmedi`);
    } else {
      try {
        await db.command({
          collMod: 'telemetries',
          timeseries: { granularity: TELEMETRY_GRANULARITY },
        });
        console.log(`  → telemetries granularity seconds → ${TELEMETRY_GRANULARITY}`);
      } catch (err) {
        // Eski MongoDB surumu / sharded kisit — veri akisini etkilemez, yalnizca depolama verimi
        console.warn(
          `  ! telemetries granularity degistirilemedi (${err instanceof Error ? err.message : String(err)}); ` +
            'koleksiyon seconds ile calismaya devam eder',
        );
      }
    }
  },
};
