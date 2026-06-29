import type { Migration } from '../runner';
import { DEFAULT_ALARM_THRESHOLDS } from '../../modules/alarm-rules/schemas/alarm-rule.constants';

/**
 * alarmThresholds SystemSettings'ten AlarmRule (system scope) koleksiyonuna tasinir.
 */
export const migrateAlarmThresholds: Migration = {
  name: '20260701120000-migrate-alarm-thresholds',
  async up(db) {
    const systemSettings = db.collection('systemsettings');
    const alarmRules = db.collection('alarmrules');

    const settings = await systemSettings.findOne({});
    const legacyThresholds = settings?.alarmThresholds as
      | typeof DEFAULT_ALARM_THRESHOLDS
      | undefined;

    const existingSystemRule = await alarmRules.findOne({ scope: 'system' });
    if (!existingSystemRule) {
      await alarmRules.insertOne({
        scope: 'system',
        thresholds: legacyThresholds ?? { ...DEFAULT_ALARM_THRESHOLDS },
        enabled: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      console.log('  → alarmrules system varsayilani olusturuldu');
    }

    const unsetResult = await systemSettings.updateMany(
      { alarmThresholds: { $exists: true } },
      { $unset: { alarmThresholds: '' } },
    );
    console.log(`  → systemsettings.alarmThresholds kaldirildi (${unsetResult.modifiedCount} kayit)`);
  },
};
