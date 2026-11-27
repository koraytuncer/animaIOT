import { MongoMemoryReplSet } from 'mongodb-memory-server-core';
import { mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';

/** e2e boyunca ayakta kalan bellek içi tek node replica set (transaction'lar için şart). */
declare global {
  var __E2E_MONGO__: MongoMemoryReplSet | undefined;
}

export const E2E_ADMIN = {
  email: 'e2e-admin@animaiot.test',
  password: 'E2eAdminPass!1',
};

/**
 * e2e ortamı — AppModule import edilmeden önce kurulmalı (ConfigModule.forRoot ortamı
 * import anında okur). process.env, apps/api/.env'deki değerlerin önüne geçer; böylece
 * testler geliştiricinin veritabanına, MQTT broker'ına veya firmware klasörüne dokunmaz.
 */
export default async function globalSetup(): Promise<void> {
  const replSet = await MongoMemoryReplSet.create({ replSet: { count: 1 } });
  globalThis.__E2E_MONGO__ = replSet;

  Object.assign(process.env, {
    NODE_ENV: 'test',
    MONGO_URI: replSet.getUri('animaiot_e2e'),
    MONGO_AUTO_INIT_REPLICA_SET: 'false',
    JWT_SECRET: 'e2e-jwt-secret-at-least-32-characters',
    JWT_EXPIRES_IN: '15m',
    SECRETS_ENCRYPTION_KEY: 'ab'.repeat(32),
    INITIAL_ADMIN_EMAIL: E2E_ADMIN.email,
    INITIAL_ADMIN_PASSWORD: E2E_ADMIN.password,
    CORS_ORIGINS: 'http://localhost:5173',
    // Ulaşılamaz broker: tüketici bağlanamaz, geliştiricinin broker'ındaki mesajları çalmaz.
    MQTT_URL: 'mqtt://127.0.0.1:9',
    MQTT_CLIENT_ID: 'animaiot-api-e2e',
    FIRMWARE_STORAGE_PATH: mkdtempSync(join(tmpdir(), 'animaiot-e2e-firmware-')),
  });
}
