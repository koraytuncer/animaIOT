import { useMemo, useState } from 'react';
import {
  DataTable,
  PageHeader,
  Skeleton,
} from '@repo/ui';
import { createTicketColumns } from '../components/TicketColumns';
import { TicketRespondDialog } from '../components/TicketRespondDialog';
import { useRespondTicket, useTickets } from '../hooks/useTickets';
import type { AdminTicket } from '../types/ticketTypes';

export function TicketsContainer() {
  const { data: tickets = [], isLoading, isError } = useTickets();
  const respondTicket = useRespondTicket();
  const [activeTicket, setActiveTicket] = useState<AdminTicket | null>(null);

  const columns = useMemo(
    () => createTicketColumns({ onRespond: setActiveTicket }),
    [],
  );

  return (
    <div className="p-4 lg:p-6">
      <PageHeader
        title="Destek Talepleri"
        description="Firma destek taleplerini görüntüleyin ve yanıtlayın."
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

      <TicketRespondDialog
        ticket={activeTicket}
        open={activeTicket !== null}
        onOpenChange={(open) => !open && setActiveTicket(null)}
        loading={respondTicket.isPending}
        onSubmit={(input) => {
          if (!activeTicket) return;
          respondTicket.mutate(
            { id: activeTicket._id, input },
            { onSuccess: () => setActiveTicket(null) },
          );
        }}
      />
    </div>
  );
}
