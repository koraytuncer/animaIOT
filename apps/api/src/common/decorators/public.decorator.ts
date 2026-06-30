import { SetMetadata } from '@nestjs/common';

export const IS_PUBLIC_KEY = 'isPublic';

/** JwtAuthGuard bu endpoint'i atlar (login, register vb.). */
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);
