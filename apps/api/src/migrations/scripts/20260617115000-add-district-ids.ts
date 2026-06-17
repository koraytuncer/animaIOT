import { ObjectId } from 'mongodb';
import type { Migration } from '../runner';

export const addDistrictIds: Migration = {
  name: '20260617115000-add-district-ids',
  async up(db) {
    const cities = db.collection('cities');
    const allCities = await cities.find({}).toArray();
    let updated = 0;

    for (const city of allCities) {
      const districts = city.districts as { _id?: unknown; code: string; label: string }[];
      const needsUpdate = districts.some((d) => !d._id);
      if (!needsUpdate) continue;

      const withIds = districts.map((d) => ({
        _id: d._id ?? new ObjectId(),
        code: d.code,
        label: d.label,
      }));

      await cities.updateOne(
        { _id: city._id },
        { $set: { districts: withIds } },
      );
      updated++;
    }

    console.log(`  → cities: ${updated} şehrin ilçelerine _id eklendi`);
  },
};
