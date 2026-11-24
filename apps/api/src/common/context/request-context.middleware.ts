import { Injectable, NestMiddleware } from '@nestjs/common';
import { randomUUID } from 'crypto';
import type { NextFunction, Request, Response } from 'express';
import { requestContext } from '../context/request-context.storage';

const REQUEST_ID_PATTERN = /^[A-Za-z0-9._-]{1,64}$/;

@Injectable()
export class RequestContextMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction): void {
    const incoming = req.headers['x-request-id'];
    // İstemci kaynaklı id yalnızca kısa ve güvenli karakterlerden oluşuyorsa kabul edilir
    // (log enjeksiyonu / sınırsız başlık boyutu engellenir).
    const requestId =
      typeof incoming === 'string' && REQUEST_ID_PATTERN.test(incoming) ? incoming : randomUUID();
    res.setHeader('x-request-id', requestId);

    requestContext.run({ requestId }, () => next());
  }
}
