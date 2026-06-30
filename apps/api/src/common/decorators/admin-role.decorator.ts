import { SetMetadata } from '@nestjs/common';
import type { AdminRole } from '@repo/types';

export const MIN_ADMIN_ROLE_KEY = 'minAdminRole';

/**
 * Endpoint'e erişebilecek admin rollerini belirler.
 * RolesGuard bu metadata'yı okuyup req.user.role ile karşılaştırır.
 * @Roles(AccountType.Admin) ile birlikte kullanılır — accountType kontrolünden SONRA çalışır.
 */
export const MinAdminRole = (...roles: AdminRole[]) => SetMetadata(MIN_ADMIN_ROLE_KEY, roles);
