import { migrations } from './registry';
import { runMigration, withDb } from './runner';

async function main() {
  await withDb(async (db) => {
    console.log(`${migrations.length} migration kontrol ediliyor…`);
    for (const migration of migrations) {
      await runMigration(db, migration);
    }
  });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
