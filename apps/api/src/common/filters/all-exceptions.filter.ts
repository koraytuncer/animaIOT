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
import { DUPLICATE_FIELD_MESSAGES, MESSAGES } from '../messages';

/** Mongo duplicate-key (E11000) hatası — hem driver hem Mongoose sarmalı varyantları yakalar. */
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
 * message daima API tarafından üretilir; frontend onu merkezi toast'ta gösterir.
 */
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger('Exception');

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message: string = MESSAGES.common.unexpectedError;

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const res = exception.getResponse();
      if (typeof res === 'string') {
        message = res;
      } else if (typeof res === 'object' && res !== null) {
        const raw = (res as { message?: string | string[] }).message;
        message = Array.isArray(raw) ? raw[0] : (raw ?? message);
      }
    } else if (exception instanceof MongooseError.CastError) {
      status = HttpStatus.BAD_REQUEST;
      message = MESSAGES.common.invalidId;
    } else if (isDuplicateKeyError(exception)) {
      status = HttpStatus.CONFLICT;
      const field = Object.keys(exception.keyValue ?? {})[0];
      message = DUPLICATE_FIELD_MESSAGES[field] ?? MESSAGES.common.duplicate;
    } else {
      this.logger.error(exception);
    }

    response.status(status).json({ success: false, message, data: null });
  }
}
