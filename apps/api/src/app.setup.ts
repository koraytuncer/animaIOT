import { Reflector } from '@nestjs/core';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { I18nService } from 'nestjs-i18n';
import helmet from 'helmet';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';
import { RequestLoggingInterceptor } from './common/interceptors/request-logging.interceptor';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';
import { i18nValidationExceptionFactory } from './common/validation/i18n-validation.factory';

/**
 * HTTP katmanının global ayarları (prefix, doğrulama, yanıt zarfı, hata filtresi).
 * `main.ts` ve e2e testleri aynı fonksiyonu kullanır — testler üretimdeki istek hattını görür.
 */
export function configureApp(app: INestApplication): void {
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
}
