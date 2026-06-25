import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { AccountType } from '@repo/types';
import { ROLES_KEY } from '../decorators/roles.decorator';
import { MESSAGES } from '../messages';
import type { AuthenticatedRequest } from '../types/auth.types';

/**
 * @Roles() ile işaretli endpoint'lerde req.user.accountType kontrolü yapar.
 * JwtAuthGuard'dan SONRA çalışmalı (req.user dolu olmalı).
 */
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const required = this.reflector.getAllAndOverride<AccountType[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!required || required.length === 0) return true;

    const req = context.switchToHttp().getRequest<AuthenticatedRequest>();
    if (!req.user || !required.includes(req.user.accountType)) {
      throw new ForbiddenException(MESSAGES.common.forbidden);
    }
    return true;
  }
}
