import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader, DataTable, ConfirmDialog, Button } from '@repo/ui';
import { usePermission } from '@/hooks/usePermission';
import { useAuthStore } from '@/store/authStore';
import { createAdminUserColumns } from '../components/AdminUserColumns';
import { AdminUserFormSheet } from '../components/AdminUserFormSheet';
import {
  useAdminUsers,
  useCreateAdminUser,
  useDeleteAdminUser,
  useUpdateAdminUser,
} from '../hooks/useAdminUsers';
import type { AdminUser } from '../types/adminUserTypes';
import type { AdminUserCreateInput, AdminUserEditInput } from '../schemas/adminUserSchema';

export function AdminUsersContainer() {
  const { data: users = [], isError } = useAdminUsers();
  const createUser = useCreateAdminUser();
  const updateUser = useUpdateAdminUser();
  const deleteUser = useDeleteAdminUser();
  const { isSuperAdmin } = usePermission();
  const currentUserId = useAuthStore((s) => s.user?.id);

  const [formOpen, setFormOpen] = useState(false);
  const [editUser, setEditUser] = useState<AdminUser | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [bulkDeleteIds, setBulkDeleteIds] = useState<string[] | null>(null);

  const isSaving = createUser.isPending || updateUser.isPending;

  function handleFormOpenChange(open: boolean) {
    setFormOpen(open);
    if (!open) setEditUser(null);
  }

  function handleCreate(values: AdminUserCreateInput) {
    createUser.mutate(values, { onSuccess: () => handleFormOpenChange(false) });
  }

  function handleUpdate(values: AdminUserEditInput) {
    if (!editUser) return;
    updateUser.mutate(
      { id: editUser._id, input: values },
      { onSuccess: () => handleFormOpenChange(false) },
    );
  }

  function handleConfirmDelete() {
    if (!deleteId) return;
    deleteUser.mutate(deleteId, { onSuccess: () => setDeleteId(null) });
  }

  async function handleConfirmBulkDelete() {
    if (!bulkDeleteIds) return;
    const ids = bulkDeleteIds;
    setBulkDeleteIds(null);
    const results = await Promise.allSettled(ids.map((id) => deleteUser.mutateAsync(id)));
    const failed = results.filter((r) => r.status === 'rejected').length;
    const succeeded = results.length - failed;
    if (failed === 0) {
      toast.success(`${succeeded} kullanici silindi.`);
    } else {
      toast.error(`${succeeded} kullanici silindi, ${failed} kullanici silinemedi.`);
    }
  }

  const columns = createAdminUserColumns({
    onEdit: isSuperAdmin
      ? (user) => {
          setEditUser(user);
          setFormOpen(true);
        }
      : undefined,
    onDelete: isSuperAdmin ? setDeleteId : undefined,
    currentUserId,
  });

  return (
    <div className="p-4 lg:p-6">
      <PageHeader
        title="Ekip & Yetkiler"
        description="Sistem yoneticilerini ve erisim yetkilerini yonetin."
      />
      {isError ? (
        <p className="text-destructive">Kullanicilar yuklenemedi.</p>
      ) : (
        <DataTable
          columns={columns}
          data={users}
          emptyMessage="Henuz kullanici kaydi yok."
          searchPlaceholder="Kullanici ara..."
          enableSelection
          toolbarActions={
            <Button
              onClick={() => { setEditUser(null); setFormOpen(true); }}
              disabled={!isSuperAdmin}
              title={!isSuperAdmin ? 'Bu işlem için yetkiniz yok' : undefined}
            >
              <Plus className="h-4 w-4" /> Yeni Kullanici
            </Button>
          }
          bulkActions={isSuperAdmin ? (rows) => (
            <Button
              variant="destructive"
              onClick={() => {
                const ids = rows.map((r) => r._id).filter((id) => id !== currentUserId);
                if (ids.length === 0) {
                  toast.error('Kendi hesabinizi silemezsiniz.');
                  return;
                }
                setBulkDeleteIds(ids);
              }}
            >
              <Trash2 className="h-4 w-4" /> Sil
            </Button>
          ) : undefined}
        />
      )}
      <AdminUserFormSheet
        key={editUser?._id ?? 'create'}
        open={formOpen}
        onOpenChange={handleFormOpenChange}
        user={editUser}
        loading={isSaving}
        onCreate={handleCreate}
        onUpdate={handleUpdate}
      />
      <ConfirmDialog
        open={deleteId !== null}
        onOpenChange={(open) => !open && setDeleteId(null)}
        title="Kullaniciyi sil"
        description="Bu kullanici kalici olarak silinir."
        destructive
        confirmLabel="Sil"
        onConfirm={handleConfirmDelete}
      />
      <ConfirmDialog
        open={bulkDeleteIds !== null}
        onOpenChange={(open) => !open && setBulkDeleteIds(null)}
        title="Secili kullanicilari sil"
        description={`${bulkDeleteIds?.length ?? 0} kullanici kalici olarak silinir.`}
        destructive
        confirmLabel="Sil"
        onConfirm={handleConfirmBulkDelete}
      />
    </div>
  );
}
