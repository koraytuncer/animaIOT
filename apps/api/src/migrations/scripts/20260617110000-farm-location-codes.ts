import type { Migration } from '../runner';

export const migrateFarmLocationCodes: Migration = {
  name: '20260617110000-farm-location-codes',
  async up(db) {
    const result = await db
      .collection('farms')
      .updateMany({}, { $unset: { city: '' } });
    console.log(
      `  → farms: eski city alanı ${result.modifiedCount} kayıttan kaldırıldı`,
    );
  },
};
