import { useMemo, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Plus } from 'lucide-react';
import { Button, DataTable, PageHeader, Skeleton } from '@repo/ui';
import { usePartnerTickets, useCreateTicket } from '../hooks/usePartnerTickets';
import { usePartnerDevices } from '@/features/partner-devices/hooks/usePartnerDevices';
import { CreateTicketDialog } from '../components/CreateTicketDialog';
import { createPartnerTicketColumns } from '../components/PartnerTicketColumns';
import type { CreateTicketInput } from '../schemas/ticketSchema';
import { partnerTicketDetailPath } from '@/routes/paths';

export function PartnerTicketsContainer() {
  const { t } = useTranslation('tickets');
  const navigate = useNavigate();
  const location = useLocation();
  const presetDeviceId = (location.state as { deviceId?: string } | null)?.deviceId;

  const { data: tickets = [], isLoading, isError } = usePartnerTickets();
  const { data: devices = [] } = usePartnerDevices();
  const createTicket = useCreateTicket();

  const [open, setOpen] = useState(false);

  // Cihaz detayından "Destek Talebi Aç" ile gelindiyse dialog'u aç.
  useEffect(() => {
    if (presetDeviceId) setOpen(true);
  }, [presetDeviceId]);

  function handleCreate(input: CreateTicketInput) {
    createTicket.mutate(input, { onSuccess: () => setOpen(false) });
  }

  const columns = useMemo(
    () =>
      createPartnerTicketColumns({
        onDetail: (ticket) => navigate(partnerTicketDetailPath(ticket._id)),
        t,
      }),
    [navigate, t],
  );

  return (
    <div className="p-4 lg:p-6">
      <PageHeader title={t('title')} description={t('subtitle')} />

      {isLoading ? (
        <Skeleton className="h-48 w-full" />
      ) : isError ? (
        <p className="text-destructive">{t('common:status.unexpectedError')}</p>
      ) : (
        <DataTable
          columns={columns}
          data={tickets}
          emptyMessage={t('noTickets')}
          toolbarActions={
            <Button onClick={() => setOpen(true)}>
              <Plus className="h-4 w-4" /> {t('new')}
            </Button>
          }
        />
      )}

      <CreateTicketDialog
        open={open}
        onOpenChange={setOpen}
        devices={devices}
        defaultDeviceId={presetDeviceId}
        loading={createTicket.isPending}
        onCreate={handleCreate}
      />
    </div>
  );
}
