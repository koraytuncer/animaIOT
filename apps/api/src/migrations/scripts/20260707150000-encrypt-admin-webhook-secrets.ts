import type { Migration } from '../runner';
import { encryptSecret } from '../../common/crypto/secret-crypto.util';
import {
  getWebhookSecretHint,
  isRawWebhookSecret,
} from '../../common/utils/webhook-secret.util';

/** Admin webhook secret alanlarini AES-256-GCM ile sifreler. */
export const encryptAdminWebhookSecrets: Migration = {
  name: '20260707150000-encrypt-admin-webhook-secrets',
  async up(db) {
    const keyHex = process.env.SECRETS_ENCRYPTION_KEY;
    if (!keyHex || keyHex.length !== 64) {
      throw new Error('SECRETS_ENCRYPTION_KEY migration icin gerekli (64 hex karakter)');
    }

    const webhooks = await db
      .collection('webhooks')
      .find({ secret: { $exists: true, $ne: null } })
      .toArray();

    let updated = 0;
    for (const webhook of webhooks) {
      const current = webhook.secret as string;
      if (!isRawWebhookSecret(current)) continue;

      await db.collection('webhooks').updateOne(
        { _id: webhook._id },
        {
          $set: {
            secret: encryptSecret(current, keyHex),
            secretHint: getWebhookSecretHint(current),
          },
        },
      );
      updated++;
    }

    console.log(`  → webhooks.secret sifrelendi (${updated} kayit)`);
  },
};
