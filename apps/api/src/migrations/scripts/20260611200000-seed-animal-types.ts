import type { Migration } from '../runner';
import { ANIMAL_TYPE_SEED } from '../data/animal-types.seed';
import { normalizeAnimals } from '../helpers/normalize-animals';

export const seedAnimalTypes: Migration = {
  name: '20260611200000-seed-animal-types',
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
    console.log(`  → animaltypes: ${ANIMAL_TYPE_SEED.length} kayıt eklendi`);

    await normalizeAnimals(db);
  },
};
