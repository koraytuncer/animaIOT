import { createAppQueryClient } from '@repo/http';

export const queryClient = createAppQueryClient({ refetchOnWindowFocus: false });
