import { PAGE_HEADERS } from '@/lib/adminCopy';
import { PageHeader, DataTable } from '@repo/ui';
import { createAuditLogColumns } from '../components/AuditLogColumns';
import { useAuditLogs } from '../hooks/useAuditLogs';

export function AuditLogsContainer() {
  const { data: logs = [], isError } = useAuditLogs();

  const columns = createAuditLogColumns();

  return (
    <div className="p-4 lg:p-6">
      <PageHeader
        title={PAGE_HEADERS.auditLogs}
        description="Sistem genelindeki yonetici islemlerini ve degisiklikleri takip edin."
      />
      {isError ? (
        <p className="text-destructive">Loglar yuklenemedi.</p>
      ) : (
        <DataTable
          columns={columns}
          data={logs}
          emptyMessage="Henuz aktivite kaydi yok."
          searchPlaceholder="Log ara..."
        />
      )}
    </div>
  );
}
