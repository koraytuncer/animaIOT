import type { Migration } from '../runner';
import {
  hashApiKey,
  getApiKeyHint,
  isRawApiKey,
} from '../../common/utils/api-key.util';

/** Mevcut düz metin partner apiKey değerlerini SHA-256 hash'e çevirir. */
export const hashPartnerApiKeys: Migration = {
  name: '20260707120000-hash-partner-api-keys',
  async up(db) {
    const partners = await db.collection('partners').find({ apiKey: { $exists: true, $ne: null } }).toArray();

    let updated = 0;
    for (const partner of partners) {
      const current = partner.apiKey as string;
      if (!isRawApiKey(current)) continue;

      await db.collection('partners').updateOne(
        { _id: partner._id },
        {
          $set: {
            apiKey: hashApiKey(current),
            apiKeyHint: getApiKeyHint(current),
          },
        },
      );
      updated++;
    }

    console.log(`  → partners.apiKey hash'lendi (${updated} kayıt)`);
  },
};
