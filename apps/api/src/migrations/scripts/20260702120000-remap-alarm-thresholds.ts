import type { Migration } from '../runner';
import { DEFAULT_ALARM_THRESHOLDS } from '../../modules/alarm-rules/schemas/alarm-rule.constants';

/**
 * AlarmThresholds formatını bodyTemperatureMin/Max, heartRateMin/Max ve coverOpenAlert alanlarına remap eder.
 * Eski temperature ve humidity alanlarını kaldırır (unset).
 */
export const remapAlarmThresholds: Migration = {
  name: '20260702120000-remap-alarm-thresholds',
  async up(db) {
    const alarmRules = db.collection('alarmrules');
    const rules = await alarmRules.find({}).toArray();

    for (const rule of rules) {
      const oldThresholds = rule.thresholds || {};
      const newThresholds = {
        bodyTemperatureMin: 37.0,
        bodyTemperatureMax: 39.7,
        heartRateMin: 48,
        heartRateMax: 100,
        batteryMin: typeof oldThresholds.batteryMin === 'number' ? oldThresholds.batteryMin : 15,
        coverOpenAlert: true,
      };

      await alarmRules.updateOne(
        { _id: rule._id },
        {
          $set: { thresholds: newThresholds },
        },
      );
    }
    console.log(`  → alarmrules thresholds formatı güncellendi (${rules.length} kayıt)`);
  },
};
