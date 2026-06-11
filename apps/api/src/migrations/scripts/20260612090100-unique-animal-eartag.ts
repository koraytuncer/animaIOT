import type { Migration } from '../runner';

/**
 * earTag sistem genelinde benzersiz olacak. Önce mevcut tekrarları
 * "-dupN" son ekiyle yeniden adlandırır (en eski kayıt korunur),
 * sonra unique index'i oluşturur.
 */
export const uniqueAnimalEarTag: Migration = {
  name: '20260612090100-unique-animal-eartag',
  async up(db) {
    const animals = db.collection('animals');

    const duplicateGroups = await animals
      .aggregate<{ _id: string; ids: unknown[] }>([
        {
          $group: {
            _id: '$earTag',
            ids: { $push: '$_id' },
            count: { $sum: 1 },
          },
        },
        { $match: { count: { $gt: 1 } } },
      ])
      .toArray();

    for (const group of duplicateGroups) {
      // İlk eklenen (_id sırası) korunur, kalanlar işaretlenir
      const [, ...rest] = group.ids;
      for (const [index, id] of rest.entries()) {
        await animals.updateOne(
          { _id: id as never },
          { $set: { earTag: `${group._id}-dup${index + 1}` } },
        );
      }
      console.warn(
        `  → UYARI: "${group._id}" küpe numarası ${rest.length} kayıtta tekrarlıydı, "-dupN" ile yeniden adlandırıldı`,
      );
    }

    await animals.createIndex({ earTag: 1 }, { unique: true });
    console.log('  → animals.earTag unique index oluşturuldu');
  },
};
