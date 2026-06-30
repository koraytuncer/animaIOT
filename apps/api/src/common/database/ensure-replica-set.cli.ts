import { loadEnv } from '../../migrations/runner';
import { ensureReplicaSet } from './ensure-replica-set';

async function main() {
  loadEnv();
  const uri = process.env.MONGO_URI;
  if (!uri) {
    throw new Error('MONGO_URI tanimli degil (.env)');
  }
  await ensureReplicaSet(uri);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
