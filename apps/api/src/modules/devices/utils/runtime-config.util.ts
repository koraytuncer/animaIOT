import type { ConfigProfileDocument } from '../../config-profiles/schemas/config-profile.schema';

/** Cihazin calisma zamani (OTA disi) alanlari — profil <-> cihaz arasinda ortak kullanilir. */
export const RUNTIME_CONFIG_KEYS = [
  'protocol',
  'targetType',
  'targetEndpoint',
  'intervalSec',
  'lora',
  'mqtt',
  'payload',
  'retry',
  'timeoutSec',
] as const;

export type RuntimeConfigKey = (typeof RUNTIME_CONFIG_KEYS)[number];

/** ConfigProfile alanlarini cihaz runtime alanlarina esler — snapshot uygulama ve device-gateway ortak kullanir. */
export function profileToRuntime(profile: ConfigProfileDocument) {
  return {
    protocol: profile.protocol,
    targetType: profile.targetType,
    targetEndpoint: profile.targetEndpoint,
    intervalSec: profile.intervalSec,
    lora: profile.lora,
    mqtt: profile.mqtt,
    payload: profile.payload,
    retry: profile.retry,
    timeoutSec: profile.timeoutSec,
  };
}
