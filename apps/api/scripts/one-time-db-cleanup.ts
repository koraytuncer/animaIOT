/**
 * BIR SEFERLIK temizlik scripti - migrations registry'sine dahil DEGILDIR.
 * cities, animaltypes, migrations koleksiyonlarini ve users icinde sadece
 * admin@animalot.com hesabini birakip geri kalan her seyi siler.
 *
 * Calistirma: npx ts-node scripts/one-time-db-cleanup.ts
 */
import { loadEnv } from '../src/migrations/runner';
import mongoose from 'mongoose';

const KEEP_ADMIN_EMAIL = 'admin@animalot.com';
const KEEP_COLLECTIONS = new Set(['cities', 'animaltypes', 'migrations', 'users']);

async function main() {
  loadEnv();
  const uri = process.env.MONGO_URI;
  if (!uri) throw new Error('MONGO_URI tanımlı değil');

  await mongoose.connect(uri);
  const db = mongoose.connection.db;
  if (!db) throw new Error('MongoDB bağlantısı kurulamadı');

  try {
    const collections = await db.listCollections().toArray();

    for (const { name } of collections) {
      if (KEEP_COLLECTIONS.has(name)) continue;
      await db.collection(name).drop();
      console.log(`[drop] ${name}`);
    }

    const usersResult = await db
      .collection('users')
      .deleteMany({ email: { $ne: KEEP_ADMIN_EMAIL } });
    console.log(`[users] ${usersResult.deletedCount} kullanıcı silindi, admin@animalot.com korundu`);
  } finally {
    await mongoose.disconnect();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
