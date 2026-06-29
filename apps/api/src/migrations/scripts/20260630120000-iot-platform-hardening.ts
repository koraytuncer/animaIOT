import type { Migration } from '../runner';

/**
 * IoT platform sertlestirme:
 * - otaEnabled kaldir, updatePolicy genislet
 * - configSource ekle
 * - firmware uyumluluk alanlari
 * - rollout audit alanlari
 * - update record attempt
 */
export const iotPlatformHardening: Migration = {
  name: '20260630120000-iot-platform-hardening',
  async up(db) {
    const devices = db.collection('devices');

    const withOtaFlag = await devices.find({ otaEnabled: { $exists: true } }).toArray();
    for (const doc of withOtaFlag) {
      const policy = doc.updatePolicy as string | undefined;
      const otaEnabled = doc.otaEnabled as boolean;
      let nextPolicy = policy ?? 'manual';

      if (otaEnabled && (policy === 'ota' || !policy)) {
        nextPolicy = 'ota';
      } else if (!otaEnabled && policy === 'ota') {
        nextPolicy = 'disabled';
      } else if (!otaEnabled) {
        nextPolicy = policy === 'force_ota' ? 'disabled' : 'manual';
      }

      await devices.updateOne(
        { _id: doc._id },
        {
          $set: { updatePolicy: nextPolicy, configSource: doc.configProfileId ? 'profile' : 'manual' },
          $unset: { otaEnabled: '' },
        },
      );
    }
    console.log(`  → devices.updatePolicy birlestirildi (${withOtaFlag.length} kayit)`);

    await devices.updateMany(
      { configSource: { $exists: false } },
      { $set: { configSource: 'manual' } },
    );

    const firmware = db.collection('firmwareversions');
    const fwCompat = await firmware.updateMany(
      { supportedHardware: { $exists: false } },
      [{ $set: { supportedHardware: ['$hardwareType'] } }],
    );
    console.log(`  → firmwareversions.supportedHardware (${fwCompat.modifiedCount} kayit)`);

    const rollouts = db.collection('firmwarerollouts');
    const rolloutStarted = await rollouts.updateMany(
      { startedAt: { $exists: false }, status: { $in: ['in_progress', 'success'] } },
      { $set: { startedAt: new Date() } },
    );
    console.log(`  → firmwarerollouts.startedAt (${rolloutStarted.modifiedCount} kayit)`);

    const records = db.collection('firmwareupdaterecords');
    const attemptDefault = await records.updateMany(
      { attempt: { $exists: false } },
      { $set: { attempt: 1 } },
    );
    console.log(`  → firmwareupdaterecords.attempt (${attemptDefault.modifiedCount} kayit)`);
  },
};
