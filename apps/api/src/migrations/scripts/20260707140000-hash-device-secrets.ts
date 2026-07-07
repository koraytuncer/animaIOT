import type { Migration } from '../runner';
import {
  hashDeviceSecret,
  isRawDeviceSecret,
} from '../../common/utils/device-secret.util';

/** Mevcut duz metin deviceSecret degerlerini SHA-256 hash'e cevirir. */
export const hashDeviceSecrets: Migration = {
  name: '20260707140000-hash-device-secrets',
  async up(db) {
    const devices = await db
      .collection('devices')
      .find({ deviceSecret: { $exists: true, $ne: null } })
      .toArray();

    let updated = 0;
    for (const device of devices) {
      const current = device.deviceSecret as string;
      if (!isRawDeviceSecret(current)) continue;

      await db.collection('devices').updateOne(
        { _id: device._id },
        { $set: { deviceSecret: hashDeviceSecret(current) } },
      );
      updated++;
    }

    console.log(`  → devices.deviceSecret hash'lendi (${updated} kayit)`);
  },
};
