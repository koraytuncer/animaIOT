import type { Migration } from '../runner';

export const dropAnimalGenders: Migration = {
  name: '20260611210000-drop-animal-genders',
  async up(db) {
    const result = await db
      .collection('animalgenders')
      .drop()
      .catch((err: { code?: number }) => {
        if (err.code === 26) return null; // namespace not found
        throw err;
      });
    console.log(
      `  → animalgenders koleksiyonu kaldırıldı${result === null ? ' (zaten yoktu)' : ''}`,
    );
  },
};
