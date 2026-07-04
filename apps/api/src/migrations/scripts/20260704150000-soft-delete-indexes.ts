import type { Migration } from '../runner';
import type { Db, IndexSpecification, CreateIndexesOptions } from 'mongodb';

/**
 * Soft delete gecisi:
 * 1. Soft delete uygulanan koleksiyonlardaki mevcut dokumanlara `deletedAt: null` ekler
 *    (partial unique index'lerin kapsamasi ve tutarlilik icin).
 * 2. Eski (global) unique index'leri kaldirir.
 * 3. Yerine yalnizca silinmemis kayitlari kapsayan partial unique index'leri kurar
 *    (semadaki tanimlarla ayni ad/opsiyon — idempotent).
 *
 * Semada `autoIndex` acik oldugu icin dev'de partial'lar zaten kurulabilir; bu migration
 * eski unique index'lerin dusurulmesini ve prod/temiz ortam tutarliligini garanti eder.
 */

// Soft delete uygulanan tum koleksiyonlar — hepsinde deletedAt:null backfill'i yapilir
const SOFT_DELETE_COLLECTIONS = [
  'users',
  'partners',
  'devices',
  'animals',
  'farms',
  'gateways',
  'configprofiles',
  'webhooks',
  'firmwareversions',
];

interface IndexConversion {
  collection: string;
  legacyIndexName: string;
  spec: IndexSpecification;
  options: CreateIndexesOptions;
}

// Eski global unique index'ler → partial (deletedAt:null) unique index'ler
const INDEX_CONVERSIONS: IndexConversion[] = [
  {
    collection: 'users',
    legacyIndexName: 'email_1',
    spec: { email: 1 },
    options: { unique: true, partialFilterExpression: { deletedAt: null }, name: 'email_active_unique' },
  },
  {
    collection: 'partners',
    legacyIndexName: 'email_1',
    spec: { email: 1 },
    options: { unique: true, partialFilterExpression: { deletedAt: null }, name: 'email_active_unique' },
  },
  {
    collection: 'devices',
    legacyIndexName: 'deviceCode_1',
    spec: { deviceCode: 1 },
    options: { unique: true, partialFilterExpression: { deletedAt: null }, name: 'deviceCode_active_unique' },
  },
  {
    collection: 'devices',
    legacyIndexName: 'hardwareId_1',
    spec: { hardwareId: 1 },
    options: {
      unique: true,
      partialFilterExpression: { hardwareId: { $type: 'string' }, deletedAt: null },
      name: 'hardwareId_active_unique',
    },
  },
  {
    collection: 'animals',
    legacyIndexName: 'earTag_1',
    spec: { earTag: 1 },
    options: { unique: true, partialFilterExpression: { deletedAt: null }, name: 'earTag_active_unique' },
  },
  {
    collection: 'gateways',
    legacyIndexName: 'gatewayCode_1',
    spec: { gatewayCode: 1 },
    options: { unique: true, partialFilterExpression: { deletedAt: null }, name: 'gatewayCode_active_unique' },
  },
  {
    collection: 'firmwareversions',
    legacyIndexName: 'version_1_hardwareType_1',
    spec: { version: 1, hardwareType: 1 },
    options: {
      unique: true,
      partialFilterExpression: { deletedAt: null },
      name: 'version_hardwareType_active_unique',
    },
  },
];

async function collectionExists(db: Db, name: string): Promise<boolean> {
  const found = await db.listCollections({ name }).toArray();
  return found.length > 0;
}

export const softDeleteIndexes: Migration = {
  name: '20260704150000-soft-delete-indexes',
  async up(db) {
    // 1. deletedAt:null backfill
    for (const name of SOFT_DELETE_COLLECTIONS) {
      if (!(await collectionExists(db, name))) continue;
      const res = await db
        .collection(name)
        .updateMany({ deletedAt: { $exists: false } }, { $set: { deletedAt: null } });
      if (res.modifiedCount > 0) {
        console.log(`  → ${name}: ${res.modifiedCount} dokumana deletedAt:null eklendi`);
      }
    }

    // 2 + 3. Eski unique index → partial unique index
    for (const conv of INDEX_CONVERSIONS) {
      if (!(await collectionExists(db, conv.collection))) continue;
      const coll = db.collection(conv.collection);
      const indexes = await coll.indexes();
      const names = new Set(indexes.map((i) => i.name));

      if (names.has(conv.legacyIndexName)) {
        await coll.dropIndex(conv.legacyIndexName);
        console.log(`  → ${conv.collection}: eski index dusuruldu (${conv.legacyIndexName})`);
      }
      if (!names.has(conv.options.name)) {
        await coll.createIndex(conv.spec, conv.options);
        console.log(`  → ${conv.collection}: partial unique index kuruldu (${conv.options.name})`);
      }
    }
  },
};
