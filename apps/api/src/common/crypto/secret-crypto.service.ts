import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  decryptSecret,
  encryptSecret,
  isEncryptedSecret,
} from './secret-crypto.util';

/**
 * Webhook gibi imzalama icin geri cozulmesi gereken sirlar icin AES-256-GCM.
 * API key / device secret gibi lookup secret'lari icin SHA-256 hash kullanilir.
 */
@Injectable()
export class SecretCryptoService {
  private readonly keyHex: string;

  constructor(config: ConfigService) {
    const hex = config.get<string>('SECRETS_ENCRYPTION_KEY');
    if (!hex || hex.length !== 64) {
      throw new Error('SECRETS_ENCRYPTION_KEY 64 hex karakter olmali');
    }
    this.keyHex = hex;
  }

  encrypt(plaintext: string): string {
    return encryptSecret(plaintext, this.keyHex);
  }

  decrypt(stored: string): string {
    return decryptSecret(stored, this.keyHex);
  }

  isEncrypted(value: string): boolean {
    return isEncryptedSecret(value);
  }
}
