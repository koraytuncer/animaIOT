import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Plus } from 'lucide-react';
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  PageHeader,
  Skeleton,
} from '@repo/ui';
import { useFirmaTickets, useCreateTicket } from '../hooks/useFirmaTickets';
import { useFirmaDevices } from '@/features/firma-devices/hooks/useFirmaDevices';
import { CreateTicketDialog } from '../components/CreateTicketDialog';
import { TicketStatusBadge } from '../components/TicketStatusBadge';
import type { CreateTicketInput } from '../schemas/ticketSchema';

export function FirmaTicketsContainer() {
  const { t } = useTranslation('tickets');
  const location = useLocation();
  const presetDeviceId = (location.state as { deviceId?: string } | null)?.deviceId;

  const { data: tickets = [], isLoading } = useFirmaTickets();
  const { data: devices = [] } = useFirmaDevices();
  const createTicket = useCreateTicket();

  const [open, setOpen] = useState(false);

  // Cihaz detayından "Destek Talebi Aç" ile gelindiyse dialog'u aç.
  useEffect(() => {
    if (presetDeviceId) setOpen(true);
  }, [presetDeviceId]);

  function handleCreate(input: CreateTicketInput) {
    createTicket.mutate(input, { onSuccess: () => setOpen(false) });
  }

  return (
    <div className="p-4 lg:p-6">
      <PageHeader
        title={t('title')}
        description={t('subtitle')}
        action={
          <Button onClick={() => setOpen(true)}>
            <Plus className="h-4 w-4" /> {t('new')}
          </Button>
        }
      />

      {isLoading ? (
        <Skeleton className="h-48 w-full" />
      ) : tickets.length === 0 ? (
        <div className="rounded-lg border border-dashed p-12 text-center text-muted-foreground">
          {t('noTickets')}
        </div>
      ) : (
        <div className="grid gap-4">
          {tickets.map((ticket) => (
            <Card key={ticket._id}>
              <CardHeader className="flex flex-row items-start justify-between gap-4 space-y-0">
                <div>
                  <CardTitle className="text-base">{ticket.subject}</CardTitle>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {new Date(ticket.createdAt).toLocaleString()} · {t(`priority.${ticket.priority}`)}
                  </p>
                </div>
                <TicketStatusBadge status={ticket.status} />
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <p className="text-muted-foreground">{ticket.message}</p>
                <div className="rounded-md bg-muted/50 p-3">
                  <p className="text-xs font-medium">{t('adminResponse')}</p>
                  <p className="mt-1 text-muted-foreground">
                    {ticket.adminResponse || t('noResponse')}
                  </p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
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
