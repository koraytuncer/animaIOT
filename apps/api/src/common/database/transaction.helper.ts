import { ClientSession, Connection } from 'mongoose';

/**
 * Birden fazla collection'i etkileyen yazma islemlerini tek bir Mongo
 * transaction'i icinde calistirir. MONGO_URI'nin replica set olmasini gerektirir
 * (bkz. apps/api/README.md "Replica Set Kurulumu").
 */
export async function runInTransaction<T>(
  connection: Connection,
  fn: (session: ClientSession) => Promise<T>,
): Promise<T> {
  const session = await connection.startSession();
  try {
    let result: T;
    await session.withTransaction(async () => {
      result = await fn(session);
    });
    return result!;
  } finally {
    await session.endSession();
  }
}
