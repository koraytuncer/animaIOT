import { randomBytes } from 'crypto';

const PREFIX = 'whsec_';

export function generateWebhookSecret(): string {
  return `${PREFIX}${randomBytes(24).toString('hex')}`;
}

export function getWebhookSecretHint(raw: string): string {
  return raw.slice(-4);
}

export function maskWebhookSecret(hint?: string): string {
  return hint ? `${PREFIX}${'•'.repeat(20)}${hint}` : `${PREFIX}${'•'.repeat(24)}`;
}

export function isRawWebhookSecret(value: string): boolean {
  return value.startsWith(PREFIX) && value.length > PREFIX.length + 16;
}
