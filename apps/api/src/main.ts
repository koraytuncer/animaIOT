import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module';
import { configureApp } from './app.setup';

/** TRUST_PROXY: 'true' | 'false' | hop sayısı | Express'in kabul ettiği liste (loopback, CIDR...). */
function parseTrustProxy(raw?: string): boolean | number | string | undefined {
  const value = raw?.trim();
  if (!value || value === 'false') return undefined;
  if (value === 'true') return true;
  if (/^\d+$/.test(value)) return Number(value);
  return value;
}

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  configureApp(app);

  const configService = app.get(ConfigService);

  // Reverse proxy / load balancer arkasında gerçek istemci IP'si (rate limit + denetim kaydı)
  // TRUST_PROXY ile açılır. Varsayılan kapalı: doğrudan erişimde X-Forwarded-For sahteciliğini önler.
  const trustProxy = parseTrustProxy(configService.get<string>('TRUST_PROXY'));
  if (trustProxy !== undefined) {
    app.set('trust proxy', trustProxy);
  }
  const corsOrigins = configService.get<string>('CORS_ORIGINS');
  const isProduction = configService.get<string>('NODE_ENV') === 'production';
  app.enableCors({
    // Prod'da CORS_ORIGINS zorunlu; dev'de tüm origin'lere izin verilir.
    origin: corsOrigins
      ? corsOrigins.split(',').map((o) => o.trim())
      : isProduction
        ? false
        : true,
    credentials: true,
  });

  await app.listen(process.env.PORT ?? 3000);
}
void bootstrap();
