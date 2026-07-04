import type { Migration } from '../runner';

/** Partner sektor alanini tum kayitlardan kaldirir. */
export const dropPartnerSector: Migration = {
  name: '20260625130000-drop-partner-sector',
  async up(db) {
    const result = await db.collection('partners').updateMany({}, { $unset: { sector: '' } });
    console.log(`  → partners.sector kaldirildi (${result.modifiedCount} kayit)`);
  },
};
