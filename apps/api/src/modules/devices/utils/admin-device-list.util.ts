import type { Query } from 'mongoose';
import type { DeviceDocument } from '../device.schema';

function applyAdminDeviceListPopulates<Q extends Query<unknown, DeviceDocument>>(query: Q): Q {
  return query
    .select('-deviceSecret -pairingCode')
    .populate('assignedToPartnerId', 'name')
    .populate('farmId', 'name')
    .populate('configProfileId', 'profileName updatePolicy updateChannel') as Q;
}

/** Admin cihaz listelerinde ortak populate/select — partner detay ve genel liste aynı alanları döner. */
export function withAdminDeviceListPopulates(
  query: Query<DeviceDocument[], DeviceDocument>,
) {
  return applyAdminDeviceListPopulates(query);
}

/** Tekil cihaz sorguları (partner detay vb.) için aynı populate seti. */
export function withAdminDeviceDetailPopulates(
  query: Query<DeviceDocument | null, DeviceDocument>,
) {
  return applyAdminDeviceListPopulates(query);
}
