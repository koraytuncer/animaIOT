import { Types } from 'mongoose';
import * as bcrypt from 'bcrypt';
import {
  AccountType,
  PartnerStatus,
  DeviceStatus,
  DeviceProtocol,
  DeviceTargetType,
  FirmwareMode,
  AdminRole,
  TicketStatus,
  TicketPriority,
} from '@repo/types';
import { isProductionEnv, type Migration } from '../runner';
import {
  generateApiKey,
  getApiKeyHint,
  hashApiKey,
} from '../../common/utils/api-key.util';
import {
  generateWebhookSecret,
} from '../../common/utils/webhook-secret.util';
import { hashDeviceSecret } from '../../common/utils/device-secret.util';

const apiKey = () => {
  const raw = generateApiKey();
  return { hash: hashApiKey(raw), hint: getApiKeyHint(raw) };
};

const DEMO_DEVICE_SECRETS: Record<string, string> = {
  'STM32-SN-1001': 'ds_demo_stm32_sn_1001_secret0001',
  'STM32-SN-1002': 'ds_demo_stm32_sn_1002_secret0002',
  'STM32-SN-1003': 'ds_demo_stm32_sn_1003_secret0003',
  'STM32-SN-1004': 'ds_demo_stm32_sn_1004_secret0004',
};

/**
 * Partner + admin + cihaz + ticket demo verisi.
 * Yeni partner/admin akışının ilk açılışta dolu görünmesi için.
 */
export const seedPartnersAdmin: Migration = {
  name: '20260625120000-seed-partners-admin',
  async up(db) {
    // Demo hesaplar (admin123 / partner123) ve bilinen cihaz secret'ları production'a
    // asla yazılmaz. Production'da ilk süper admin INITIAL_ADMIN_EMAIL /
    // INITIAL_ADMIN_PASSWORD ile API açılışında oluşturulur (bkz. InitialAdminService).
    if (isProductionEnv()) {
      console.log('  → production: demo partner/admin/cihaz seed atlandi');
      return;
    }

    const activeKey = apiKey();
    const pendingKey = apiKey();
    const now = new Date();
    const users = db.collection('users');
    const partners = db.collection('partners');
    const devices = db.collection('devices');
    const tickets = db.collection('tickets');

    const adminHash = await bcrypt.hash('admin123', 10);
    const partnerHash = await bcrypt.hash('partner123', 10);

    // --- Super admin ---
    await users.updateOne(
      { email: 'admin@animaiot.com' },
      {
        $set: {
          firstName: 'Sistem',
          lastName: 'Yöneticisi',
          email: 'admin@animaiot.com',
          phone: '+900000000000',
          passwordHash: adminHash,
          country: 'TR',
          language: 'tr',
          accountType: AccountType.Admin,
          role: AdminRole.SuperAdmin,
          updatedAt: now,
        },
        $setOnInsert: { createdAt: now },
      },
      { upsert: true },
    );
    console.log('  → admin: admin@animaiot.com / admin123');

    // Demo partner lokasyonu — taksonomiden ilçesi olan ilk TR ilini seç (profil tam görünsün)
    const demoCity = await db
      .collection('cities')
      .findOne({ countryCode: 'TR', 'districts.0': { $exists: true } });
    const demoDistrict = demoCity?.districts?.[0];

    // --- Aktif partner ---
    const activePartnerId = new Types.ObjectId();
    await partners.updateOne(
      { email: 'partner@demo.com' },
      {
        $set: {
          name: 'Demo Hayvancılık A.Ş.',
          email: 'partner@demo.com',
          phone: '+905551112233',
          taxNumber: '1234567890',
          taxOffice: demoCity?.label ?? 'Konya',
          contactName: 'Ahmet Yılmaz',
          country: 'TR',
          countryCode: 'TR',
          cityId: demoCity?._id,
          districtId: demoDistrict?._id,
          city: demoCity?.label ?? 'Konya',
          apiKey: activeKey.hash,
          apiKeyHint: activeKey.hint,
          webhookSecret: generateWebhookSecret(),
          status: PartnerStatus.Active,
          updatedAt: now,
        },
        $setOnInsert: { _id: activePartnerId, createdAt: now },
      },
      { upsert: true },
    );
    const activePartner = await partners.findOne({ email: 'partner@demo.com' });
    const partnerId = activePartner!._id;

    await users.updateOne(
      { email: 'partner@demo.com' },
      {
        $set: {
          firstName: 'Demo Hayvancılık A.Ş.',
          lastName: '',
          email: 'partner@demo.com',
          phone: '+905551112233',
          passwordHash: partnerHash,
          country: 'TR',
          language: 'tr',
          accountType: AccountType.Company,
          partnerId,
          updatedAt: now,
        },
        $setOnInsert: { createdAt: now },
      },
      { upsert: true },
    );
    console.log('  → aktif partner: partner@demo.com / partner123');

    // --- Onay bekleyen partner (demo akış) ---
    const pendingPartnerId = new Types.ObjectId();
    await partners.updateOne(
      { email: 'bekleyen@demo.com' },
      {
        $set: {
          name: 'Bekleyen Çiftlik Ltd.',
          email: 'bekleyen@demo.com',
          phone: '+905554443322',
          apiKey: pendingKey.hash,
          apiKeyHint: pendingKey.hint,
          webhookSecret: generateWebhookSecret(),
          status: PartnerStatus.Pending,
          country: 'TR',
          updatedAt: now,
        },
        $setOnInsert: { _id: pendingPartnerId, createdAt: now },
      },
      { upsert: true },
    );
    const pendingPartner = await partners.findOne({ email: 'bekleyen@demo.com' });
    await users.updateOne(
      { email: 'bekleyen@demo.com' },
      {
        $set: {
          firstName: 'Bekleyen Çiftlik Ltd.',
          lastName: '',
          email: 'bekleyen@demo.com',
          phone: '+905554443322',
          passwordHash: partnerHash,
          country: 'TR',
          language: 'tr',
          accountType: AccountType.Company,
          partnerId: pendingPartner!._id,
          updatedAt: now,
        },
        $setOnInsert: { createdAt: now },
      },
      { upsert: true },
    );
    console.log('  → bekleyen partner: bekleyen@demo.com (pending)');

    // --- Aktif partnerya atanmış cihazlar ---
    const deviceCodes = [
      { code: 'STM32-SN-1001', status: DeviceStatus.Online, protocol: DeviceProtocol.Http },
      { code: 'STM32-SN-1002', status: DeviceStatus.Online, protocol: DeviceProtocol.Mqtt },
      { code: 'STM32-SN-1003', status: DeviceStatus.Offline, protocol: DeviceProtocol.Lora },
      { code: 'STM32-SN-1004', status: DeviceStatus.Unknown, protocol: DeviceProtocol.Https },
    ];
    for (const d of deviceCodes) {
      await devices.updateOne(
        { deviceCode: d.code },
        {
          $set: {
            deviceCode: d.code,
            firmwareVersion: '1.0.0',
            currentFirmwareVersion: '1.0.0',
            hardwareType: 'STM32F4',
            status: d.status,
            lastSeenAt: now,
            assignedToPartnerId: partnerId,
            protocol: d.protocol,
            targetType:
              d.protocol === DeviceProtocol.Mqtt
                ? DeviceTargetType.Mqtt
                : DeviceTargetType.Http,
            targetEndpoint: 'https://demo.com/api/telemetry',
            updatePolicy: FirmwareMode.Manual,
            updateChannel: 'stable',
            intervalSec: 3600,
            lora:
              d.protocol === DeviceProtocol.Lora
                ? { gateway: 'GW-01', frequency: 868, spreadingFactor: 7 }
                : undefined,
            deviceSecret: hashDeviceSecret(DEMO_DEVICE_SECRETS[d.code]),
            updatedAt: now,
          },
          $setOnInsert: { createdAt: now },
        },
        { upsert: true },
      );
    }
    console.log(`  → ${deviceCodes.length} cihaz aktif partnerya atandı`);

    // --- Demo ticket'lar ---
    const companyUser = await users.findOne({ email: 'partner@demo.com' });
    const firstDevice = await devices.findOne({ deviceCode: 'STM32-SN-1003' });
    await tickets.deleteMany({ partnerId });
    await tickets.insertMany([
      {
        partnerId,
        deviceId: firstDevice!._id,
        createdBy: companyUser!._id,
        subject: 'Cihaz veri göndermiyor',
        message: 'STM32-SN-1003 cihazı 3 saattir telemetri göndermiyor.',
        status: TicketStatus.Open,
        priority: TicketPriority.High,
        createdAt: now,
        updatedAt: now,
      },
      {
        partnerId,
        createdBy: companyUser!._id,
        subject: 'Webhook entegrasyonu hakkında',
        message: 'Webhook secret rotasyonu nasıl yapılır?',
        status: TicketStatus.InProgress,
        priority: TicketPriority.Normal,
        adminResponse: 'Ayarlar sayfasından yeni secret üretebilirsiniz.',
        createdAt: now,
        updatedAt: now,
      },
    ]);
    console.log('  → 2 demo ticket eklendi');
  },
};
