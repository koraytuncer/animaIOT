import type { AdminDevice } from '@/features/devices/types/deviceTypes';

export function getDevicePartnerId(device: AdminDevice): string | null {
  if (!device.assignedToPartnerId) return null;
  return typeof device.assignedToPartnerId === 'object'
    ? device.assignedToPartnerId._id
    : device.assignedToPartnerId;
}

/** Cihazın efektif OTA politikası OTA-açık mı? (profil override'ı dahil). */
export function isDeviceOtaEligible(device: AdminDevice): boolean {
  const policy = device.configSource === 'profile'
    ? device.configProfileId?.updatePolicy
    : device.updatePolicy;
  return policy === 'ota';
}
