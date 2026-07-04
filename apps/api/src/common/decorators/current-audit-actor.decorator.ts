import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { AuditActor } from '../../modules/audit-logs/services/audit-logs.service';
import type { AuthenticatedRequest } from '../types/auth.types';

/**
 * Controller handler'ina denetim aktorunu (adminin kimligi + IP) enjekte eder.
 * JwtAuthGuard'dan sonra calisan endpoint'lerde kullanilir.
 */
export const CurrentAuditActor = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): AuditActor => {
    const req = ctx
      .switchToHttp()
      .getRequest<AuthenticatedRequest & { ip?: string }>();
    return {
      userId: req.user.userId,
      email: req.user.email,
      ipAddress: req.ip,
    };
  },
);
