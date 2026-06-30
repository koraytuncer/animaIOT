import { MongoClient } from 'mongodb';

const NOT_YET_INITIALIZED = 94;

interface EnsureReplicaSetOptions {
  replSetName?: string;
  timeoutMs?: number;
}

function log(message: string) {
  console.log(`[mongo] ${message}`);
}

function warn(message: string) {
  console.warn(`[mongo] ${message}`);
}

const REPLICATION_DISABLED_HINT =
  "mongod replication modunda degil. Bir kerelik: mongod'u --replSet rs0 ile baslatin (bkz. apps/api/README.md).";

/** replicaSet query param'ini cikarir; directConnection ekler (init oncesi baglanti icin). */
export function toDirectConnectionUri(uri: string): string {
  const withoutReplicaSet = uri
    .replace(/([?&])replicaSet=[^&]+&/g, '$1')
    .replace(/([?&])replicaSet=[^&]+$/g, '')
    .replace(/[?&]$/, '');

  const separator = withoutReplicaSet.includes('?') ? '&' : '?';
  if (/[?&]directConnection=/.test(withoutReplicaSet)) {
    return withoutReplicaSet;
  }
  return `${withoutReplicaSet}${separator}directConnection=true`;
}

function extractHost(uri: string): string {
  const match = uri.match(/mongodb(?:\+srv)?:\/\/(?:[^@]+@)?([^/?]+)/);
  return match?.[1] ?? 'localhost:27017';
}

function extractReplSetName(uri: string, fallback: string): string {
  const match = uri.match(/[?&]replicaSet=([^&]+)/);
  return match?.[1] ?? fallback;
}

function isReplicationDisabled(error: unknown): boolean {
  const err = error as { code?: number; codeName?: string; message?: string };
  if (err.codeName === 'NoReplicationEnabled' || err.code === 76) return true;
  const msg = (err.message ?? '').toLowerCase();
  return (
    msg.includes('not running with --replset') ||
    msg.includes('not started with the replset option') ||
    msg.includes('not started with replication') ||
    msg.includes('no replication enabled')
  );
}

async function waitForPrimary(client: MongoClient, timeoutMs: number): Promise<void> {
  const deadline = Date.now() + timeoutMs;
  const admin = client.db().admin();

  while (Date.now() < deadline) {
    try {
      const status = await admin.command({ replSetGetStatus: 1 });
      const hasPrimary = status.members?.some(
        (m: { stateStr?: string }) => m.stateStr === 'PRIMARY',
      );
      if (hasPrimary) return;
    } catch {
      // Init sonrasi kisa sure status alinamayabilir.
    }
    await new Promise((resolve) => setTimeout(resolve, 500));
  }

  throw new Error(`Replica set ${timeoutMs}ms icinde PRIMARY durumuna gecemedi`);
}

/**
 * Tek node replica set icin rs.initiate() calistirir (idempotent).
 * mongod'un --replSet ile baslatilmis olmasi gerekir; aksi halde uyari verir.
 */
export async function ensureReplicaSet(
  uri: string,
  options: EnsureReplicaSetOptions = {},
): Promise<void> {
  const replSetName =
    options.replSetName ??
    process.env.MONGO_REPLICA_SET_NAME ??
    extractReplSetName(uri, 'rs0');
  const timeoutMs = options.timeoutMs ?? 30_000;
  const directUri = toDirectConnectionUri(uri);
  const memberHost = extractHost(uri);

  const client = new MongoClient(directUri);
  try {
    await client.connect();
    const admin = client.db().admin();

    try {
      const status = await admin.command({ replSetGetStatus: 1 });
      if (status.ok === 1) {
        log(`Replica set '${replSetName}' zaten aktif.`);
        return;
      }
    } catch (error: unknown) {
      if (isReplicationDisabled(error)) {
        warn(REPLICATION_DISABLED_HINT);
        return;
      }
      const code = (error as { code?: number }).code;
      if (code !== NOT_YET_INITIALIZED) {
        throw error;
      }
    }

    log(`Replica set '${replSetName}' baslatiliyor (host: ${memberHost})…`);
    try {
      await admin.command({
        replSetInitiate: {
          _id: replSetName,
          members: [{ _id: 0, host: memberHost }],
        },
      });
    } catch (error: unknown) {
      if (isReplicationDisabled(error)) {
        warn(REPLICATION_DISABLED_HINT);
        return;
      }
      throw error;
    }

    await waitForPrimary(client, timeoutMs);
    log(`Replica set '${replSetName}' PRIMARY durumda.`);
  } finally {
    await client.close();
  }
}
