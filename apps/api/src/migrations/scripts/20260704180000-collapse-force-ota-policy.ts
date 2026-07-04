import type { Migration } from '../runner';

/**
 * UpdatePolicy'den 'force_ota' kaldırıldı — kullanıcılar OTA ile Zorunlu OTA
 * arasındaki farkı anlamlandıramıyordu ve ikisi de aynı davranıyordu (OTA
 * polling ile güncelleme alır). Tek 'ota' politikasına birleştirildi.
 */
export const collapseForceOtaPolicy: Migration = {
  name: '20260704180000-collapse-force-ota-policy',
  async up(db) {
    const devicesResult = await db
      .collection('devices')
      .updateMany({ updatePolicy: 'force_ota' }, { $set: { updatePolicy: 'ota' } });
    console.log(`  → devices.updatePolicy force_ota->ota (${devicesResult.modifiedCount} kayıt)`);

    const profilesResult = await db
      .collection('configprofiles')
      .updateMany({ updatePolicy: 'force_ota' }, { $set: { updatePolicy: 'ota' } });
    console.log(
      `  → configprofiles.updatePolicy force_ota->ota (${profilesResult.modifiedCount} kayıt)`,
    );
  },
};
