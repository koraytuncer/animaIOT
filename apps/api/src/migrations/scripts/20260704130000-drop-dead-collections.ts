import type { Migration } from '../runner';

/**
 * Olu koleksiyonlari kaldirir:
 * - firmwares: hicbir sema/kodda referansi yok (eski firmware model adinin artigi).
 * - devicegroups: DeviceGroup ODM modeli ve rollout hedeflemesi koddan cikarildi
 *   (koleksiyona yazan CRUD/UI hicbir zaman olmadi, hep bos kaliyordu).
 */
export const dropDeadCollections: Migration = {
  name: '20260704130000-drop-dead-collections',
  async up(db) {
    const existing = await db.listCollections().toArray();
    const names = new Set(existing.map((c) => c.name));

    for (const name of ['firmwares', 'devicegroups']) {
      if (names.has(name)) {
        await db.collection(name).drop();
        console.log(`  → drop: ${name}`);
      } else {
        console.log(`  → yok, atlandi: ${name}`);
      }
    }
  },
};
