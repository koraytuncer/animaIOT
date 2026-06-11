import type { Migration } from '../runner';

/**
 * Device şemasına farmId eklendi (zorunlu). Mevcut cihazları backfill eder:
 * - Tek çiftlik varsa hepsini ona atar.
 * - Birden fazla çiftlik varsa dokunmaz; farmId'siz cihazlar hiçbir
 *   kullanıcının listesinde görünmez, elle atanmaları gerekir (loglanır).
 */
export const deviceFarmBackfill: Migration = {
  name: '20260612090000-device-farm-backfill',
  async up(db) {
    const farms = await db.collection('farms').find().toArray();
    const orphanFilter = { farmId: { $exists: false } };

    if (farms.length === 1) {
      const result = await db
        .collection('devices')
        .updateMany(orphanFilter, { $set: { farmId: farms[0]._id } });
      console.log(
        `  → ${result.modifiedCount} cihaz "${farms[0].name}" çiftliğine atandı`,
      );
      return;
    }

    const orphans = await db
      .collection('devices')
      .find(orphanFilter)
      .project({ deviceCode: 1 })
      .toArray();
    if (orphans.length === 0) {
      console.log('  → farmId bekleyen cihaz yok');
      return;
    }
    console.warn(
      `  → UYARI: ${farms.length} çiftlik var, otomatik atama yapılmadı. ` +
        `farmId bekleyen cihazlar: ${orphans.map((d) => d.deviceCode).join(', ')}`,
    );
  },
};
