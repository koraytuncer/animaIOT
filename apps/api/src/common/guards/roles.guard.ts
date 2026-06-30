import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { AccountType, AdminRole } from '@repo/types';
import { ROLES_KEY } from '../decorators/roles.decorator';
import { MIN_ADMIN_ROLE_KEY } from '../decorators/admin-role.decorator';
import { MESSAGES } from '../messages';
import type { AuthenticatedRequest } from '../types/auth.types';

/**
 * @Roles() ile işaretli endpoint'lerde req.user.accountType, @MinAdminRole() ile
 * işaretli endpoint'lerde req.user.role kontrolü yapar. JwtAuthGuard'dan SONRA çalışmalı.
 */
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const required = this.reflector.getAllAndOverride<AccountType[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    const requiredAdminRoles = this.reflector.getAllAndOverride<AdminRole[]>(MIN_ADMIN_ROLE_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if ((!required || required.length === 0) && (!requiredAdminRoles || requiredAdminRoles.length === 0)) {
      return true;
    }

    const req = context.switchToHttp().getRequest<AuthenticatedRequest>();
    if (!req.user) {
      throw new ForbiddenException(MESSAGES.common.forbidden);
    }
    if (required && required.length > 0 && !required.includes(req.user.accountType)) {
      throw new ForbiddenException(MESSAGES.common.forbidden);
    }
    if (
      requiredAdminRoles &&
      requiredAdminRoles.length > 0 &&
      (!req.user.role || !requiredAdminRoles.includes(req.user.role))
    ) {
      throw new ForbiddenException(MESSAGES.common.forbidden);
    }
    return true;
  }
}
