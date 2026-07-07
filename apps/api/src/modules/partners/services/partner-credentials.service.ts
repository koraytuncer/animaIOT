import { Injectable } from '@nestjs/common';
import { SecretCryptoService } from '../../../common/crypto/secret-crypto.service';
import {
  generateApiKey,
  getApiKeyHint,
  hashApiKey,
  maskApiKey,
} from '../../../common/utils/api-key.util';
import {
  generateWebhookSecret,
  getWebhookSecretHint,
  maskWebhookSecret,
} from '../../../common/utils/webhook-secret.util';

export interface IssuedPartnerCredentials {
  rawApiKey: string;
  rawWebhookSecret: string;
  stored: {
    apiKey: string;
    apiKeyHint: string;
    webhookSecret: string;
    webhookSecretHint: string;
  };
}

@Injectable()
export class PartnerCredentialsService {
  constructor(private readonly crypto: SecretCryptoService) {}

  issue(): IssuedPartnerCredentials {
    const rawApiKey = generateApiKey();
    const rawWebhookSecret = generateWebhookSecret();
    return {
      rawApiKey,
      rawWebhookSecret,
      stored: {
        apiKey: hashApiKey(rawApiKey),
        apiKeyHint: getApiKeyHint(rawApiKey),
        webhookSecret: this.crypto.encrypt(rawWebhookSecret),
        webhookSecretHint: getWebhookSecretHint(rawWebhookSecret),
      },
    };
  }

  decryptWebhookSecret(stored: string): string {
    return this.crypto.decrypt(stored);
  }

  maskApiKey(hint?: string): string {
    return maskApiKey(hint);
  }

  maskWebhookSecret(hint?: string): string {
    return maskWebhookSecret(hint);
  }
}
