import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  DataTable,
  PageHeader,
  Skeleton,
} from '@repo/ui';
import { createTicketColumns } from '../components/TicketColumns';
import { useTickets } from '../hooks/useTickets';
import { ticketDetailPath } from '@/routes/paths';
import { PAGE_HEADERS } from '@/lib/adminCopy';

export function TicketsContainer() {
  const navigate = useNavigate();
  const { data: tickets = [], isLoading, isError } = useTickets();

  const columns = useMemo(
    () => createTicketColumns({ onDetail: (ticket) => navigate(ticketDetailPath(ticket._id)) }),
    [navigate],
  );

  return (
    <div className="p-4 lg:p-6">
      <PageHeader
        title={PAGE_HEADERS.tickets}
        description="Partner destek taleplerini görüntüleyin ve yanıtlayın."
      />

      {isLoading ? (
        <Skeleton className="h-48 w-full" />
      ) : isError ? (
        <p className="text-destructive">Talepler yüklenemedi.</p>
      ) : (
        <DataTable
          columns={columns}
          data={tickets}
          emptyMessage="Açık destek talebi yok."
        />
      )}
    </div>
  );
}
