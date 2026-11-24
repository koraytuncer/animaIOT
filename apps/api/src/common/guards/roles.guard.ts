import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AccountType, AdminRole } from '@repo/types';
import { ROLES_KEY } from '../decorators/roles.decorator';
import { MIN_ADMIN_ROLE_KEY } from '../decorators/admin-role.decorator';
import { MESSAGES } from '../messages';
import type { AuthenticatedRequest } from '../types/auth.types';

/** Durum değiştirmeyen HTTP metodları — admin alt rol kısıtı bunlara uygulanmaz. */
const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

/** @MinAdminRole verilmemiş admin yazma endpoint'lerinin varsayılan rolleri. */
const DEFAULT_ADMIN_WRITE_ROLES: AdminRole[] = [AdminRole.Admin, AdminRole.SuperAdmin];

/**
 * @Roles() ile işaretli endpoint'lerde req.user.accountType, @MinAdminRole() ile
 * işaretli endpoint'lerde req.user.role kontrolü yapar. JwtAuthGuard'dan SONRA çalışmalı.
 *
 * Admin endpoint'leri varsayılan olarak yazmaya kapalıdır (deny-by-default):
 * @Roles(AccountType.Admin) altındaki GET dışı her route, açıkça @MinAdminRole ile
 * genişletilmedikçe yalnızca admin/superadmin rolüne açıktır. Böylece `observer`
 * salt-okunur kalır, `support` yalnızca açıkça izin verilen işlemleri yapar.
 */
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const required = this.reflector.getAllAndOverride<AccountType[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    const explicitAdminRoles = this.reflector.getAllAndOverride<AdminRole[]>(MIN_ADMIN_ROLE_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    const roles = required ?? [];
    const adminRoles = explicitAdminRoles ?? [];
    const hasRoles = roles.length > 0;
    const hasExplicitAdminRoles = adminRoles.length > 0;
    if (!hasRoles && !hasExplicitAdminRoles) {
      return true;
    }

    const req = context
      .switchToHttp()
      .getRequest<AuthenticatedRequest & { method?: string }>();
    if (!req.user) {
      throw new ForbiddenException(MESSAGES.common.forbidden);
    }
    if (hasRoles && !roles.includes(req.user.accountType)) {
      throw new ForbiddenException(MESSAGES.common.forbidden);
    }

    // Admin'e özel route + yazma metodu + açık rol listesi yok → varsayılan kısıt
    const isAdminOnlyRoute =
      hasRoles && roles.every((accountType) => accountType === AccountType.Admin);
    const isWrite = !SAFE_METHODS.has((req.method ?? 'GET').toUpperCase());
    const requiredAdminRoles = hasExplicitAdminRoles
      ? adminRoles
      : isAdminOnlyRoute && isWrite
        ? DEFAULT_ADMIN_WRITE_ROLES
        : undefined;

    if (
      requiredAdminRoles &&
      (!req.user.role || !requiredAdminRoles.includes(req.user.role))
    ) {
      throw new ForbiddenException(MESSAGES.common.forbidden);
    }
    return true;
  }
}
