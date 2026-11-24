import * as fs from 'fs';
import * as path from 'path';
import mongoose, { type mongo } from 'mongoose';

export const MIGRATIONS_COLLECTION = 'migrations';
export const MIGRATIONS_LOCK_COLLECTION = 'migration_locks';

const LOCK_ID = 'migrate';
/** Çökmüş bir çalıştırmanın bıraktığı kilit bu süreden sonra bayat sayılır. */
const LOCK_STALE_MS = 30 * 60 * 1000;

export interface Migration {
  name: string;
  up: (db: mongo.Db) => Promise<void>;
}

/** Demo/seed migration'larının production'da çalışmaması için ortak kontrol. */
export function isProductionEnv(): boolean {
  return process.env.NODE_ENV === 'production';
}

export function loadEnv() {
  const envPath = path.resolve(__dirname, '../../.env');
  if (!fs.existsSync(envPath)) return;
  for (const line of fs.readFileSync(envPath, 'utf8').split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq);
    const value = trimmed.slice(eq + 1);
    if (!process.env[key]) process.env[key] = value;
  }
}

export async function withDb<T>(fn: (db: mongo.Db) => Promise<T>): Promise<T> {
  loadEnv();
  const uri = process.env.MONGO_URI;
  if (!uri) throw new Error('MONGO_URI tanımlı değil');

  await mongoose.connect(uri);
  const db = mongoose.connection.db;
  if (!db) throw new Error('MongoDB bağlantısı kurulamadı');

  try {
    return await fn(db);
  } finally {
    await mongoose.disconnect();
  }
}

/**
 * Eş zamanlı iki deploy'un aynı migration'ı çift çalıştırmasını engelleyen kilit.
 * `_id` benzersizliği sayesinde yalnızca bir süreç kilidi alabilir; bayat kilit devralınır.
 */
export async function acquireMigrationLock(db: mongo.Db): Promise<void> {
  const locks = db.collection<{ _id: string; lockedAt: Date; pid: number }>(
    MIGRATIONS_LOCK_COLLECTION,
  );
  const now = new Date();
  await locks.deleteOne({ _id: LOCK_ID, lockedAt: { $lt: new Date(now.getTime() - LOCK_STALE_MS) } });
  try {
    await locks.insertOne({ _id: LOCK_ID, lockedAt: now, pid: process.pid });
  } catch (err) {
    if ((err as { code?: number }).code === 11000) {
      throw new Error(
        'Baska bir migration calismasi suruyor (migration_locks). Bitmesini bekleyin; ' +
          'surec coktuyse kilit 30 dk sonra otomatik bayatlar.',
      );
    }
    throw err;
  }
}

export async function releaseMigrationLock(db: mongo.Db): Promise<void> {
  await db
    .collection<{ _id: string }>(MIGRATIONS_LOCK_COLLECTION)
    .deleteOne({ _id: LOCK_ID });
}

export async function isApplied(db: mongo.Db, name: string) {
  return Boolean(await db.collection(MIGRATIONS_COLLECTION).findOne({ name }));
}

export async function markApplied(db: mongo.Db, name: string) {
  await db
    .collection(MIGRATIONS_COLLECTION)
    .insertOne({ name, appliedAt: new Date() });
}

export async function runMigration(db: mongo.Db, migration: Migration) {
  if (await isApplied(db, migration.name)) {
    console.log(`[skip] ${migration.name}`);
    return;
  }

  await migration.up(db);
  await markApplied(db, migration.name);
  console.log(`[ok] ${migration.name}`);
}
