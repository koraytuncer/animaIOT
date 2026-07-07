import type { Migration } from '../runner';
import { Types } from 'mongoose';

/** farm.userId alanini string'den ObjectId'ye normalize eder. */
export const normalizeFarmUserId: Migration = {
  name: '20260707180000-normalize-farm-userid',
  async up(db) {
    const farms = await db
      .collection('farms')
      .find({ userId: { $type: 'string' } })
      .project({ userId: 1 })
      .toArray();

    let updated = 0;
    for (const farm of farms) {
      const raw = farm.userId as string;
      if (!Types.ObjectId.isValid(raw)) continue;
      await db.collection('farms').updateOne(
        { _id: farm._id },
        { $set: { userId: new Types.ObjectId(raw) } },
      );
      updated++;
    }

    console.log(`  → farms.userId ObjectId'ye cevrildi (${updated} kayit)`);
  },
};
