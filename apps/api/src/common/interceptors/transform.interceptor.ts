import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { I18nContext } from 'nestjs-i18n';
import { map, Observable } from 'rxjs';
import { RESPONSE_MESSAGE_KEY } from '../decorators/response-message.decorator';
import { RAW_RESPONSE_KEY } from '../decorators/raw-response.decorator';

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T | null;
}

/**
 * Tüm başarılı response'ları tek tip zarfa sarar: { success, message, data }.
 * message, @ResponseMessage'dan okunan i18n key'inin çevrilmiş halidir.
 */
@Injectable()
export class TransformInterceptor<T> implements NestInterceptor<
  T,
  ApiResponse<T>
> {
  constructor(private readonly reflector: Reflector) {}

  intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Observable<ApiResponse<T>> {
    // SSE/stream gibi ham yanıt döndüren route'lar zarfa sarılmaz.
    const raw = this.reflector.get<boolean>(RAW_RESPONSE_KEY, context.getHandler());
    if (raw) return next.handle() as Observable<ApiResponse<T>>;

    const messageKey =
      this.reflector.get<string>(RESPONSE_MESSAGE_KEY, context.getHandler()) ??
      '';

    const i18nCtx = I18nContext.current(context);

    // i18n key'i çevir, key yoksa boş string kalır
    const message: string = messageKey && i18nCtx
      ? String(i18nCtx.translate(messageKey, { defaultValue: messageKey }))
      : messageKey;

    return next.handle().pipe(
      map((data) => ({
        success: true,
        message,
        data: (data ?? null) as T | null,
      })),
    );
  }
}
