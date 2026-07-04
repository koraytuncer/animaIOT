import type { Migration } from '../runner';

/**
 * Eksik performans index'lerini ve cities unique index'ini garanti eder.
 * Sema seviyesinde de tanimli (dev'de autoIndex kurar); bu migration prod/temiz
 * ortamlar icin idempotent guvence saglar. createIndex ayni spec ile idempotenttir.
 *
 * Not: cities semasi autoIndex:false oldugu icin {countryCode,code} unique index'i
 * Mongoose otomatik kurmaz — burada acikca olusturulur.
 */
export const addPerformanceIndexes: Migration = {
  name: '20260704140000-add-performance-indexes',
  async up(db) {
    await db.collection('farms').createIndex({ userId: 1 });
    await db.collection('users').createIndex({ partnerId: 1, accountType: 1 });
    await db.collection('gateways').createIndex({ partnerId: 1 });
    await db.collection('devices').createIndex({ assignedToPartnerId: 1, status: 1 });
    await db
      .collection('webhookdeliveries')
      .createIndex({ webhookId: 1, createdAt: -1 });

    // cities: autoIndex:false — unique index'i acikca garanti et
    await db
      .collection('cities')
      .createIndex({ countryCode: 1, code: 1 }, { unique: true });

    console.log('  → performans index\'leri ve cities unique index garanti edildi');
  },
};
