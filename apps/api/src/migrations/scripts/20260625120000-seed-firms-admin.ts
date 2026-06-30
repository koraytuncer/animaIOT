import { Types } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { randomBytes } from 'crypto';
import {
  AccountType,
  FirmaStatus,
  DeviceStatus,
  DeviceProtocol,
  DeviceTargetType,
  FirmwareMode,
  AdminRole,
  TicketStatus,
  TicketPriority,
} from '@repo/types';
import type { Migration } from '../runner';

const apiKey = () => `ak_${randomBytes(24).toString('hex')}`;
const secret = () => `whsec_${randomBytes(24).toString('hex')}`;

/**
 * Firma + admin + cihaz + ticket demo verisi.
 * Yeni firma/admin akışının ilk açılışta dolu görünmesi için.
 */
export const seedFirmsAdmin: Migration = {
  name: '20260625120000-seed-firms-admin',
  async up(db) {
    const now = new Date();
    const users = db.collection('users');
    const firmas = db.collection('firmas');
    const devices = db.collection('devices');
    const tickets = db.collection('tickets');

    const adminHash = await bcrypt.hash('admin123', 10);
    const firmaHash = await bcrypt.hash('firma123', 10);

    // --- Super admin ---
    await users.updateOne(
      { email: 'admin@heyeio.com' },
      {
        $set: {
          firstName: 'Sistem',
          lastName: 'Yöneticisi',
          email: 'admin@heyeio.com',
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
    console.log('  → admin: admin@heyeio.com / admin123');

    // Demo firma lokasyonu — taksonomiden ilçesi olan ilk TR ilini seç (profil tam görünsün)
    const demoCity = await db
      .collection('cities')
      .findOne({ countryCode: 'TR', 'districts.0': { $exists: true } });
    const demoDistrict = demoCity?.districts?.[0];

    // --- Aktif firma ---
    const activeFirmaId = new Types.ObjectId();
    await firmas.updateOne(
      { email: 'firma@demo.com' },
      {
        $set: {
          name: 'Demo Hayvancılık A.Ş.',
          email: 'firma@demo.com',
          phone: '+905551112233',
          taxNumber: '1234567890',
          taxOffice: demoCity?.label ?? 'Konya',
          contactName: 'Ahmet Yılmaz',
          country: 'TR',
          countryCode: 'TR',
          cityId: demoCity?._id,
          districtId: demoDistrict?._id,
          city: demoCity?.label ?? 'Konya',
          apiKey: apiKey(),
          webhookSecret: secret(),
          status: FirmaStatus.Active,
          updatedAt: now,
        },
        $setOnInsert: { _id: activeFirmaId, createdAt: now },
      },
      { upsert: true },
    );
    const activeFirma = await firmas.findOne({ email: 'firma@demo.com' });
    const firmaId = activeFirma!._id;

    await users.updateOne(
      { email: 'firma@demo.com' },
      {
        $set: {
          firstName: 'Demo Hayvancılık A.Ş.',
          lastName: '',
          email: 'firma@demo.com',
          phone: '+905551112233',
          passwordHash: firmaHash,
          country: 'TR',
          language: 'tr',
          accountType: AccountType.Company,
          firmaId,
          updatedAt: now,
        },
        $setOnInsert: { createdAt: now },
      },
      { upsert: true },
    );
    console.log('  → aktif firma: firma@demo.com / firma123');

    // --- Onay bekleyen firma (demo akış) ---
    const pendingFirmaId = new Types.ObjectId();
    await firmas.updateOne(
      { email: 'bekleyen@demo.com' },
      {
        $set: {
          name: 'Bekleyen Çiftlik Ltd.',
          email: 'bekleyen@demo.com',
          phone: '+905554443322',
          apiKey: apiKey(),
          webhookSecret: secret(),
          status: FirmaStatus.Pending,
          country: 'TR',
          updatedAt: now,
        },
        $setOnInsert: { _id: pendingFirmaId, createdAt: now },
      },
      { upsert: true },
    );
    const pendingFirma = await firmas.findOne({ email: 'bekleyen@demo.com' });
    await users.updateOne(
      { email: 'bekleyen@demo.com' },
      {
        $set: {
          firstName: 'Bekleyen Çiftlik Ltd.',
          lastName: '',
          email: 'bekleyen@demo.com',
          phone: '+905554443322',
          passwordHash: firmaHash,
          country: 'TR',
          language: 'tr',
          accountType: AccountType.Company,
          firmaId: pendingFirma!._id,
          updatedAt: now,
        },
        $setOnInsert: { createdAt: now },
      },
      { upsert: true },
    );
    console.log('  → bekleyen firma: bekleyen@demo.com (pending)');

    // --- Aktif firmaya atanmış cihazlar ---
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
            assignedToFirmId: firmaId,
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
            updatedAt: now,
          },
          $setOnInsert: { createdAt: now },
        },
        { upsert: true },
      );
    }
    console.log(`  → ${deviceCodes.length} cihaz aktif firmaya atandı`);

    // --- Demo ticket'lar ---
    const companyUser = await users.findOne({ email: 'firma@demo.com' });
    const firstDevice = await devices.findOne({ deviceCode: 'STM32-SN-1003' });
    await tickets.deleteMany({ firmaId });
    await tickets.insertMany([
      {
        firmaId,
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
        firmaId,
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
