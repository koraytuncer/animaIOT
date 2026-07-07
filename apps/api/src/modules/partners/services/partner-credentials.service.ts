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

export interface IssuedApiKey {
  rawApiKey: string;
  stored: {
    apiKey: string;
    apiKeyHint: string;
  };
}

export interface IssuedWebhookSecret {
  raw: string;
  stored: {
    secret: string;
    secretHint: string;
  };
}

@Injectable()
export class PartnerCredentialsService {
  constructor(private readonly crypto: SecretCryptoService) {}

  issue(): IssuedPartnerCredentials {
    const apiKey = this.issueApiKey();
    const webhook = this.issueWebhookSecret();
    return {
      rawApiKey: apiKey.rawApiKey,
      rawWebhookSecret: webhook.raw,
      stored: {
        apiKey: apiKey.stored.apiKey,
        apiKeyHint: apiKey.stored.apiKeyHint,
        webhookSecret: webhook.stored.secret,
        webhookSecretHint: webhook.stored.secretHint,
      },
    };
  }

  issueApiKey(): IssuedApiKey {
    const rawApiKey = generateApiKey();
    return {
      rawApiKey,
      stored: {
        apiKey: hashApiKey(rawApiKey),
        apiKeyHint: getApiKeyHint(rawApiKey),
      },
    };
  }

  issueWebhookSecret(): IssuedWebhookSecret {
    const raw = generateWebhookSecret();
    return {
      raw,
      stored: {
        secret: this.crypto.encrypt(raw),
        secretHint: getWebhookSecretHint(raw),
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
