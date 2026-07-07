import type { Migration } from '../runner';
import { Types } from 'mongoose';

/** devices.farmId string kayitlarini ObjectId'ye cevirir. */
export const normalizeDeviceFarmId: Migration = {
  name: '20260707200000-normalize-device-farmid',
  async up(db) {
    const devices = await db
      .collection('devices')
      .find({ farmId: { $type: 'string' } })
      .project({ farmId: 1 })
      .toArray();

    let updated = 0;
    for (const device of devices) {
      const raw = device.farmId as string;
      if (!Types.ObjectId.isValid(raw)) continue;
      await db.collection('devices').updateOne(
        { _id: device._id },
        { $set: { farmId: new Types.ObjectId(raw) } },
      );
      updated++;
    }

    console.log(`  → devices.farmId ObjectId'ye cevrildi (${updated} kayit)`);
  },
};
