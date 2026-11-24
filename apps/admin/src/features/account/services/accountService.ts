import type { AuthUserProfile } from '@repo/types';
import { authService } from '@/features/auth/services/authService';
import type { AccountInput } from '../schemas/accountSchema';

export const accountService = {
  getProfile: (): Promise<AuthUserProfile> => authService.getProfile(),
  updateProfile: (input: AccountInput): Promise<AuthUserProfile> => authService.updateProfile(input),
};
