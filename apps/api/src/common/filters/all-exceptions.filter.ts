import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Response } from 'express';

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
    let message = 'Beklenmeyen bir hata oluştu';

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const res = exception.getResponse();
      if (typeof res === 'string') {
        message = res;
      } else if (typeof res === 'object' && res !== null) {
        const raw = (res as { message?: string | string[] }).message;
        message = Array.isArray(raw) ? raw[0] : (raw ?? message);
      }
    } else {
      this.logger.error(exception);
    }

    response.status(status).json({ success: false, message, data: null });
  }
}
