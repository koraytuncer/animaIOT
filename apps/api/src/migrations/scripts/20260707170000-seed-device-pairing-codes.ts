import type { Migration } from '../runner';
import { hashPairingCode, issuePairingCode } from '../../common/utils/pairing-code.util';

/** Mevcut cihazlara aktivasyon kodu uretir (hash DB'de, ham kod konsola yazilir). */
export const seedDevicePairingCodes: Migration = {
  name: '20260707170000-seed-device-pairing-codes',
  async up(db) {
    const devices = await db
      .collection('devices')
      .find({
        deletedAt: null,
        $or: [{ pairingCode: { $exists: false } }, { pairingCode: null }],
      })
      .project({ deviceCode: 1 })
      .toArray();

    if (devices.length === 0) {
      console.log('  → pairingCode: guncellenecek cihaz yok');
      return;
    }

    const usedHashes = new Set(
      (
        await db
          .collection('devices')
          .find({ pairingCode: { $exists: true, $ne: null } })
          .project({ pairingCode: 1 })
          .toArray()
      ).map((d) => d.pairingCode as string),
    );

    const issued: { deviceCode: string; pairingCode: string }[] = [];

    for (const device of devices) {
      let raw = '';
      let hash = '';
      for (let attempt = 0; attempt < 20; attempt++) {
        const next = issuePairingCode();
        if (!usedHashes.has(next.hash)) {
          raw = next.raw;
          hash = next.hash;
          usedHashes.add(hash);
          break;
        }
      }
      if (!hash) {
        console.warn(`  → pairingCode uretilemedi: ${device.deviceCode}`);
        continue;
      }

      await db.collection('devices').updateOne(
        { _id: device._id },
        { $set: { pairingCode: hash } },
      );
      issued.push({ deviceCode: device.deviceCode as string, pairingCode: raw });
    }

    console.log(`  → pairingCode atandi (${issued.length} cihaz)`);
    for (const row of issued) {
      console.log(`     ${row.deviceCode} → ${row.pairingCode}`);
    }
  },
};
