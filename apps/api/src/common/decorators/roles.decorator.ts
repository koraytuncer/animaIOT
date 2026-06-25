import { SetMetadata } from '@nestjs/common';
import type { AccountType } from '@repo/types';

export const ROLES_KEY = 'roles';

/**
 * Endpoint'e erişebilecek hesap tiplerini belirler.
 * RolesGuard bu metadata'yı okuyup req.user.accountType ile karşılaştırır.
 */
export const Roles = (...roles: AccountType[]) => SetMetadata(ROLES_KEY, roles);
