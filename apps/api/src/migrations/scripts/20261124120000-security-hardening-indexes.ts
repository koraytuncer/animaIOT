import type { Migration } from '../runner';

/**
 * Güvenlik/performans sıkılaştırması için eksik index'ler. Şema seviyesinde de tanımlı
 * (dev'de autoIndex kurar); bu migration prod/temiz ortamlar için idempotent güvence sağlar.
 *
 * - animals: çiftlik bazlı liste + dashboard sayımları
 * - tickets: partnerin kendi talepleri, admin durum filtresi
 * - auditlogs: yeniden eskiye liste + aksiyon/admin filtreleri
 * - partners.apiKey: her `/v1/*` isteğinde hash ile lookup (benzersiz, silinmemişler arasında)
 */
export const securityHardeningIndexes: Migration = {
  name: '20261124120000-security-hardening-indexes',
  async up(db) {
    await db.collection('animals').createIndex({ farmId: 1, status: 1 });

    await db.collection('tickets').createIndex({ partnerId: 1, createdAt: -1 });
    await db.collection('tickets').createIndex({ status: 1, createdAt: -1 });

    await db.collection('auditlogs').createIndex({ createdAt: -1 });
    await db.collection('auditlogs').createIndex({ action: 1, createdAt: -1 });
    await db.collection('auditlogs').createIndex({ adminUserId: 1, createdAt: -1 });

    await db.collection('partners').createIndex(
      { apiKey: 1 },
      {
        unique: true,
        partialFilterExpression: { deletedAt: null },
        name: 'apiKey_active_unique',
      },
    );

    console.log('  → animals/tickets/auditlogs/partners.apiKey index\'leri garanti edildi');
  },
};
