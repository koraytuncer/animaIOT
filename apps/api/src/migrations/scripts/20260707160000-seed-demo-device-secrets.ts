import { isProductionEnv, type Migration } from '../runner';
import { hashDeviceSecret } from '../../common/utils/device-secret.util';

/** Demo seed cihazlarina bilinen deviceSecret hash'i ekler (simulator uyumlu). */
const DEMO_DEVICE_SECRETS: Record<string, string> = {
  'STM32-SN-1001': 'ds_demo_stm32_sn_1001_secret0001',
  'STM32-SN-1002': 'ds_demo_stm32_sn_1002_secret0002',
  'STM32-SN-1003': 'ds_demo_stm32_sn_1003_secret0003',
  'STM32-SN-1004': 'ds_demo_stm32_sn_1004_secret0004',
};

export const seedDemoDeviceSecrets: Migration = {
  name: '20260707160000-seed-demo-device-secrets',
  async up(db) {
    // Herkesçe bilinen demo secret'lar production cihazlarına yazılmaz
    if (isProductionEnv()) {
      console.log('  → production: demo cihaz secret seed atlandi');
      return;
    }

    let updated = 0;
    for (const [deviceCode, rawSecret] of Object.entries(DEMO_DEVICE_SECRETS)) {
      const result = await db.collection('devices').updateOne(
        { deviceCode, $or: [{ deviceSecret: { $exists: false } }, { deviceSecret: null }] },
        { $set: { deviceSecret: hashDeviceSecret(rawSecret) } },
      );
      if (result.modifiedCount > 0) updated++;
    }
    console.log(`  → demo cihaz deviceSecret eklendi (${updated} kayit)`);
    console.log('  → demo secret\'lar: STM32-SN-1001..1004 icin ds_demo_stm32_sn_* (README/simulator)');
  },
};
