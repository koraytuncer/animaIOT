import type { Migration } from '../runner';
import { Types } from 'mongoose';

/** animals.farmId string kayitlarini ObjectId'ye cevirir. */
export const normalizeAnimalFarmId: Migration = {
  name: '20260707190000-normalize-animal-farmid',
  async up(db) {
    const animals = await db
      .collection('animals')
      .find({ farmId: { $type: 'string' } })
      .project({ farmId: 1 })
      .toArray();

    let updated = 0;
    for (const animal of animals) {
      const raw = animal.farmId as string;
      if (!Types.ObjectId.isValid(raw)) continue;
      await db.collection('animals').updateOne(
        { _id: animal._id },
        { $set: { farmId: new Types.ObjectId(raw) } },
      );
      updated++;
    }

    console.log(`  → animals.farmId ObjectId'ye cevrildi (${updated} kayit)`);
  },
};
