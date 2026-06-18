import type { Migration } from '../runner';
import { ANIMAL_TYPE_SEED } from '../data/animal-types.seed';

export const updateAnimalBreeds: Migration = {
  name: '20260618110000-update-animal-breeds',
  async up(db) {
    const now = new Date();
    const animalTypes = db.collection('animaltypes');

    await animalTypes.deleteMany({});
    await animalTypes.insertMany(
      ANIMAL_TYPE_SEED.map((row) => ({
        ...row,
        active: true,
        createdAt: now,
        updatedAt: now,
      })),
    );

    const totalBreeds = ANIMAL_TYPE_SEED.reduce(
      (sum, at) => sum + at.breeds.length,
      0,
    );
    for (const at of ANIMAL_TYPE_SEED) {
      console.log(`  → ${at.code}: ${at.breeds.length} ırk`);
    }
    console.log(`  → Toplam: ${ANIMAL_TYPE_SEED.length} tür, ${totalBreeds} ırk`);
  },
};
