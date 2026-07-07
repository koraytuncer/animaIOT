import type { Migration } from '../runner';
import { encryptSecret } from '../../common/crypto/secret-crypto.util';
import {
  getWebhookSecretHint,
  isRawWebhookSecret,
} from '../../common/utils/webhook-secret.util';

/** Mevcut duz metin partner webhookSecret degerlerini AES-256-GCM ile sifreler. */
export const encryptPartnerWebhookSecrets: Migration = {
  name: '20260707130000-encrypt-partner-webhook-secrets',
  async up(db) {
    const keyHex = process.env.SECRETS_ENCRYPTION_KEY;
    if (!keyHex || keyHex.length !== 64) {
      throw new Error('SECRETS_ENCRYPTION_KEY migration icin gerekli (64 hex karakter)');
    }

    const partners = await db
      .collection('partners')
      .find({ webhookSecret: { $exists: true, $ne: null } })
      .toArray();

    let updated = 0;
    for (const partner of partners) {
      const current = partner.webhookSecret as string;
      if (!isRawWebhookSecret(current)) continue;

      await db.collection('partners').updateOne(
        { _id: partner._id },
        {
          $set: {
            webhookSecret: encryptSecret(current, keyHex),
            webhookSecretHint: getWebhookSecretHint(current),
          },
        },
      );
      updated++;
    }

    console.log(`  → partners.webhookSecret sifrelendi (${updated} kayit)`);
  },
};
