import type { Migration } from '../runner';

/** Firma sektor alanini tum kayitlardan kaldirir. */
export const dropFirmaSector: Migration = {
  name: '20260625130000-drop-firma-sector',
  async up(db) {
    const result = await db.collection('firmas').updateMany({}, { $unset: { sector: '' } });
    console.log(`  → firmas.sector kaldirildi (${result.modifiedCount} kayit)`);
  },
};
