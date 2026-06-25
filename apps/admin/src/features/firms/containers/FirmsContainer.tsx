import { useNavigate } from 'react-router-dom';
import { PageHeader, DataTable } from '@repo/ui';
import { createFirmColumns } from '../components/FirmColumns';
import { useFirms } from '../hooks/useFirms';
import { firmDetailPath } from '@/routes/paths';

export function FirmsContainer() {
  const navigate = useNavigate();
  const { data: firms = [], isError } = useFirms();

  const columns = createFirmColumns({
    onDetail: (id) => navigate(firmDetailPath(id)),
  });

  return (
    <div className="p-4 lg:p-6">
      <PageHeader
        title="Firmalar"
        description="Kayıtlı firmaları onaylayın, API anahtarlarını yönetin ve cihaz atayın."
      />
      {isError ? (
        <p className="text-destructive">Firmalar yüklenemedi.</p>
      ) : (
        <DataTable columns={columns} data={firms} emptyMessage="Henüz firma kaydı yok." />
      )}
    </div>
  );
}
