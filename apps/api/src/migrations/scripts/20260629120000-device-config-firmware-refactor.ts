import type { Migration } from '../runner';

/**
 * Device / ConfigProfile / Firmware domain refactor migration.
 * - firmwareVersion → currentFirmwareVersion
 * - firmwareMode → updatePolicy
 * - ConfigProfile'dan OTA alanlarini kaldir
 * - description → releaseNote (firmware)
 */
export const deviceConfigFirmwareRefactor: Migration = {
  name: '20260629120000-device-config-firmware-refactor',
  async up(db) {
    const devices = db.collection('devices');

    const fwRename = await devices.updateMany(
      { firmwareVersion: { $exists: true }, currentFirmwareVersion: { $exists: false } },
      { $rename: { firmwareVersion: 'currentFirmwareVersion' } },
    );
    console.log(`  → devices.currentFirmwareVersion (${fwRename.modifiedCount} kayit)`);

    const policyRename = await devices.updateMany(
      { firmwareMode: { $exists: true }, updatePolicy: { $exists: false } },
      { $rename: { firmwareMode: 'updatePolicy' } },
    );
    console.log(`  → devices.updatePolicy (${policyRename.modifiedCount} kayit)`);

    const channelDefault = await devices.updateMany(
      { updateChannel: { $exists: false } },
      { $set: { updateChannel: 'stable' } },
    );
    console.log(`  → devices.updateChannel varsayilan (${channelDefault.modifiedCount} kayit)`);

    const profiles = db.collection('configprofiles');
    const profileClean = await profiles.updateMany(
      {},
      { $unset: { firmwareMode: '', otaEnabled: '', firmwareVersion: '' } },
    );
    console.log(`  → configprofiles OTA alanlari kaldirildi (${profileClean.modifiedCount} kayit)`);

    const firmware = db.collection('firmwareversions');
    const withDesc = await firmware
      .find({ description: { $exists: true, $ne: null } })
      .toArray();
    for (const doc of withDesc) {
      await firmware.updateOne(
        { _id: doc._id },
        {
          $set: { releaseNote: doc.description },
          $unset: { description: '' },
        },
      );
    }
    console.log(`  → firmwareversions.releaseNote (${withDesc.length} kayit)`);

    const channelFw = await firmware.updateMany(
      { channel: { $exists: false } },
      { $set: { channel: 'stable' } },
    );
    console.log(`  → firmwareversions.channel varsayilan (${channelFw.modifiedCount} kayit)`);

    const partners = db.collection('partners');
    const partnersWithMode = await partners
      .find({ 'deviceDefaults.firmwareMode': { $exists: true } })
      .toArray();
    for (const partner of partnersWithMode) {
      const defaults = partner.deviceDefaults as Record<string, unknown>;
      await partners.updateOne(
        { _id: partner._id },
        {
          $set: { 'deviceDefaults.updatePolicy': defaults.firmwareMode },
          $unset: { 'deviceDefaults.firmwareMode': '' },
        },
      );
    }
    console.log(`  → partners.deviceDefaults.updatePolicy (${partnersWithMode.length} kayit)`);
  },
};
