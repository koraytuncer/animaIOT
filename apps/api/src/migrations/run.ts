import { migrations } from './registry';
import {
  acquireMigrationLock,
  releaseMigrationLock,
  runMigration,
  withDb,
} from './runner';

async function main() {
  await withDb(async (db) => {
    await acquireMigrationLock(db);
    try {
      console.log(`${migrations.length} migration kontrol ediliyor…`);
      for (const migration of migrations) {
        await runMigration(db, migration);
      }
    } finally {
      await releaseMigrationLock(db);
    }
  });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
