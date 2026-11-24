import {
  CallHandler,
  ExecutionContext,
  Injectable,
  Logger,
  NestInterceptor,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { Observable, tap } from 'rxjs';
import { getRequestId } from '../context/request-context.storage';

@Injectable()
export class RequestLoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger('HTTP');

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const http = context.switchToHttp();
    const req = http.getRequest<Request>();
    const res = http.getResponse<Response>();
    const started = Date.now();

    return next.handle().pipe(
      tap({
        next: () => this.log(req, res.statusCode, started),
        error: () => this.log(req, res.statusCode || 500, started),
      }),
    );
  }

  private log(req: Request, statusCode: number, started: number): void {
    this.logger.log(
      JSON.stringify({
        requestId: getRequestId(),
        method: req.method,
        // Query string loglanmaz — cihaz secret'ı gibi hassas parametreler URL'de taşınabiliyor
        path: req.originalUrl.split('?')[0],
        statusCode,
        durationMs: Date.now() - started,
      }),
    );
  }
}
