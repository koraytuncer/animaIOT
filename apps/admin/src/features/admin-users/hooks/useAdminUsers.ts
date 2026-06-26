import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { adminUsersService } from '../services/adminUsersService';
import type { AdminUserCreateInput, AdminUserUpdateInput } from '../schemas/adminUserSchema';

export const ADMIN_USERS_KEY = ['admin', 'users'] as const;

export function adminUserDetailKey(id: string) {
  return [...ADMIN_USERS_KEY, id] as const;
}

export function useAdminUsers() {
  return useQuery({
    queryKey: ADMIN_USERS_KEY,
    queryFn: ({ signal }) => adminUsersService.getAll(signal),
  });
}

export function useAdminUserDetail(id: string) {
  return useQuery({
    queryKey: adminUserDetailKey(id),
    queryFn: ({ signal }) => adminUsersService.getById(id, signal),
    enabled: !!id,
  });
}

export function useCreateAdminUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: AdminUserCreateInput) => adminUsersService.create(input),
    onSuccess: () => qc.invalidateQueries({ queryKey: ADMIN_USERS_KEY }),
  });
}

export function useUpdateAdminUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: AdminUserUpdateInput }) =>
      adminUsersService.update(id, input),
    onSuccess: (_data, { id }) => {
      qc.invalidateQueries({ queryKey: ADMIN_USERS_KEY });
      qc.invalidateQueries({ queryKey: adminUserDetailKey(id) });
    },
  });
}

export function useDeleteAdminUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => adminUsersService.remove(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ADMIN_USERS_KEY }),
  });
}
