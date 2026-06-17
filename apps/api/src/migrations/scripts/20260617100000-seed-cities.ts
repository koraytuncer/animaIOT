import type { Migration } from '../runner';
import { CITY_SEED } from '../data/cities.seed';

export const seedCities: Migration = {
  name: '20260617100000-seed-cities',
  async up(db) {
    const now = new Date();
    const cities = db.collection('cities');

    await cities.deleteMany({});
    await cities.insertMany(
      CITY_SEED.map((row) => ({
        ...row,
        active: true,
        createdAt: now,
        updatedAt: now,
      })),
    );

    const districtCount = CITY_SEED.reduce(
      (total, city) => total + city.districts.length,
      0,
    );
    console.log(
      `  → cities: ${CITY_SEED.length} il, ${districtCount} ilçe eklendi`,
    );
  },
};
