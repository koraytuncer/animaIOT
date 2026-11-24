import { NestFactory, Reflector } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { I18nService } from 'nestjs-i18n';
import helmet from 'helmet';
import { AppModule } from './app.module';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';
import { RequestLoggingInterceptor } from './common/interceptors/request-logging.interceptor';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';
import { i18nValidationExceptionFactory } from './common/validation/i18n-validation.factory';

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
  app.use(helmet());
  app.setGlobalPrefix('api');
  // DTO doğrulama hataları constraint adına göre i18n key'ine çevrilir (AllExceptionsFilter çevirir).
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      exceptionFactory: i18nValidationExceptionFactory,
    }),
  );
  app.useGlobalInterceptors(
    new RequestLoggingInterceptor(),
    new TransformInterceptor(app.get(Reflector)),
  );
  app.useGlobalFilters(new AllExceptionsFilter(app.get(I18nService)));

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
