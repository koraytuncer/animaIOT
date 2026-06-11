import * as fs from 'fs';
import * as path from 'path';
import mongoose, { type mongo } from 'mongoose';

export const MIGRATIONS_COLLECTION = 'migrations';

export interface Migration {
  name: string;
  up: (db: mongo.Db) => Promise<void>;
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
