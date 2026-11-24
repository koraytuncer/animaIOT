import { NO_PERMISSION_HINT, usePermission } from '@/hooks/usePermission';
import {
  DEVICE_PROTOCOL_LABEL,
  DEVICE_TARGET_TYPE_LABEL,
} from '@/lib/labels';
import { PAGE_HEADERS } from '@/lib/adminCopy';
import { Button, ConfirmDialog, DataTable, PageHeader, TableRowActions } from '@repo/ui';
import type { ColumnDef } from '@tanstack/react-table';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import { ConfigProfileFormSheet } from '../components/ConfigProfileFormSheet';
import {
  useConfigProfiles,
  useCreateConfigProfile,
  useDeleteConfigProfile,
  useUpdateConfigProfile,
} from '../hooks/useConfigProfiles';
import type { ConfigProfile, ConfigProfileCreateInput } from '../types/configProfileTypes';

export function ConfigProfilesContainer() {
  // Yazma işlemleri yalnızca admin/superadmin rolüne açık (observer ve support salt okur).
  const { canManage } = usePermission();
  const { data: profiles = [], isError } = useConfigProfiles();
  const createProfile = useCreateConfigProfile();
  const updateProfile = useUpdateConfigProfile();
  const deleteProfile = useDeleteConfigProfile();

  const [formOpen, setFormOpen] = useState(false);
  const [editingProfile, setEditingProfile] = useState<ConfigProfile | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const loading = createProfile.isPending || updateProfile.isPending;

  function handleFormOpenChange(open: boolean) {
    setFormOpen(open);
    if (!open) setEditingProfile(null);
  }

  function handleFormSubmit(values: ConfigProfileCreateInput) {
    if (editingProfile) {
      updateProfile.mutate(
        { id: editingProfile._id, input: values },
        { onSuccess: () => handleFormOpenChange(false) },
      );
    } else {
      createProfile.mutate(values, { onSuccess: () => handleFormOpenChange(false) });
    }
  }

  function handleConfirmDelete() {
    if (!deleteId) return;
    deleteProfile.mutate(deleteId, { onSuccess: () => setDeleteId(null) });
  }

  const columns: ColumnDef<ConfigProfile>[] = [
    {
      accessorKey: 'profileName',
      header: 'Profil Adı',
      cell: ({ row }) => (
        <div className="flex flex-col">
          <span className="font-semibold text-sm">{row.original.profileName}</span>
          {row.original.description && (
            <span className="text-xs text-muted-foreground">{row.original.description}</span>
          )}
        </div>
      ),
    },
    {
      accessorKey: 'protocol',
      header: 'Protokol',
      cell: ({ row }) => (
        <span className="font-mono text-xs uppercase bg-muted px-1.5 py-0.5 rounded border">
          {DEVICE_PROTOCOL_LABEL[row.original.protocol] ?? row.original.protocol}
        </span>
      ),
    },
    {
      accessorKey: 'targetType',
      header: 'Hedef Tipi',
      cell: ({ row }) => DEVICE_TARGET_TYPE_LABEL[row.original.targetType] ?? row.original.targetType,
    },
    {
      accessorKey: 'targetEndpoint',
      header: 'Hedef Endpoint',
      cell: ({ row }) => (
        <span className="font-mono text-xs max-w-[200px] truncate block" title={row.original.targetEndpoint}>
          {row.original.targetEndpoint ?? '—'}
        </span>
      ),
    },
    {
      accessorKey: 'intervalSec',
      header: 'Aralık (sn)',
      cell: ({ row }) => `${row.original.intervalSec} sn`,
    },
    {
      accessorKey: 'retry',
      header: 'Retry',
      cell: ({ row }) => row.original.retry ?? '—',
    },
    {
      id: 'actions',
      header: 'İşlemler',
      meta: { headerClassName: 'text-right', cellClassName: 'text-right' },
      cell: ({ row }) => (
        <TableRowActions
          onEdit={
            canManage
              ? () => {
            setEditingProfile(row.original);
            setFormOpen(true);
          }
              : undefined
          }
          onDelete={canManage ? () => setDeleteId(row.original._id) : undefined}
        />
      ),
    },
  ];

  return (
    <div className="p-4 lg:p-6">
      <PageHeader
        title={PAGE_HEADERS.configProfiles}
        description="Cihazlara atanabilecek ortak konfigürasyon profillerini (şablonlarını) yönetin."
      />
      {isError ? (
        <p className="text-destructive">Profiller yüklenemedi.</p>
      ) : (
        <DataTable
          columns={columns}
          data={profiles}
          emptyMessage="Henüz konfigürasyon profili tanımlanmamış."
          searchPlaceholder="Profil ara..."
          toolbarActions={
            <Button
              onClick={() => { setEditingProfile(null); setFormOpen(true); }}
              disabled={!canManage} title={!canManage ? NO_PERMISSION_HINT : undefined}
            >
              <Plus className="h-4 w-4" /> Yeni Profil
            </Button>
          }
        />
      )}

      <ConfigProfileFormSheet
        open={formOpen}
        onOpenChange={handleFormOpenChange}
        profile={editingProfile}
        loading={loading}
        onSubmit={handleFormSubmit}
      />

      <ConfirmDialog
        open={deleteId !== null}
        onOpenChange={(open) => !open && setDeleteId(null)}
        title="Profili Sil"
        description="Bu konfigürasyon profilini silmek istediğinize emin misiniz? Bu işlem geri alınamaz."
        destructive
        confirmLabel="Sil"
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
