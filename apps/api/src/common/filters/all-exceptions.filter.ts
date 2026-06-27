import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Response } from 'express';
import { Error as MongooseError } from 'mongoose';
import { I18nService, I18nContext } from 'nestjs-i18n';
import { DUPLICATE_FIELD_MESSAGES, MESSAGES } from '../messages';

/** Mongo duplicate-key (E11000) hatası — hem driver hem Mongoose varyantları. */
function isDuplicateKeyError(
  exception: unknown,
): exception is { code: number; keyValue?: Record<string, unknown> } {
  return (
    typeof exception === 'object' &&
    exception !== null &&
    (exception as { code?: unknown }).code === 11000
  );
}

/**
 * Tüm hataları tek tip zarfa sarar: { success: false, message, data: null }.
 * message, i18n key'i ise istekteki dile çevrilir; değilse olduğu gibi döner.
 */
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger('Exception');

  constructor(private readonly i18n: I18nService) {}

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const i18nCtx = I18nContext.current(host);

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let messageKey: string = MESSAGES.common.unexpectedError;

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const res = exception.getResponse();
      if (typeof res === 'string') {
        messageKey = res;
      } else if (typeof res === 'object' && res !== null) {
        const raw = (res as { message?: string | string[] }).message;
        messageKey = Array.isArray(raw) ? raw[0] : (raw ?? messageKey);
      }
    } else if (exception instanceof MongooseError.CastError) {
      this.logger.error('Cast Error details:', exception);
      status = HttpStatus.BAD_REQUEST;
      messageKey = MESSAGES.common.invalidId;
    } else if (isDuplicateKeyError(exception)) {
      status = HttpStatus.CONFLICT;
      const field = Object.keys(exception.keyValue ?? {})[0];
      messageKey = DUPLICATE_FIELD_MESSAGES[field] ?? MESSAGES.common.duplicate;
    } else {
      this.logger.error(exception);
    }

    // i18n key'i çevir, eğer key'e karşılık yoksa (çeviri olmayan düz metin) olduğu gibi döner
    const message = i18nCtx
      ? i18nCtx.translate(messageKey, { defaultValue: messageKey })
      : this.i18n.translate(messageKey, { defaultValue: messageKey });

    response.status(status).json({ success: false, message, data: null });
  }
}
