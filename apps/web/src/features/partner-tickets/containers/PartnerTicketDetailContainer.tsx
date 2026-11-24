import { PARTNER_ROUTES } from '@/routes/paths';
import { Button, Card, Skeleton } from '@repo/ui';
import { ArrowLeft, Building2, ShieldCheck } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useParams } from 'react-router-dom';
import { TicketPriorityBadge } from '../components/TicketPriorityBadge';
import { TicketStatusBadge } from '../components/TicketStatusBadge';
import { usePartnerTickets } from '../hooks/usePartnerTickets';

export function PartnerTicketDetailContainer() {
  const { id = '' } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { t } = useTranslation('tickets');
  const { data: tickets = [], isLoading } = usePartnerTickets();

  const ticket = tickets.find((tk) => tk._id === id) ?? null;

  if (isLoading) {
    return (
      <div className="space-y-4 p-4 lg:p-6">
        <Skeleton className="h-8 w-48" />
        <div className="flex flex-col gap-4 lg:flex-row">
          <Skeleton className="h-48 lg:w-64" />
          <Skeleton className="h-64 flex-1" />
        </div>
      </div>
    );
  }

  if (!ticket) return null;

  return (
    <div className="p-4 lg:p-6">
      {/* Başlık */}
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          aria-label={t('common:actions.back')}
          onClick={() => navigate(PARTNER_ROUTES.tickets)}
        >
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <h1 className="text-xl font-semibold">{ticket.subject}</h1>
      </div>

      <div className="flex flex-col gap-6 lg:flex-row">
        {/* Sol — Meta bilgiler */}
        <Card className="gap-0 overflow-hidden p-0 lg:w-64 lg:shrink-0">
          <div className="divide-y divide-border/60">
            {ticket.deviceId && (
              <div className="px-5 py-3">
                <p className="text-xs text-muted-foreground">{t('device')}</p>
                <p className="mt-0.5 text-sm font-medium">{ticket.deviceId.deviceCode}</p>
              </div>
            )}
            <div className="px-5 py-3">
              <p className="text-xs text-muted-foreground">{t('priorityLabel')}</p>
              <div className="mt-1">
                <TicketPriorityBadge priority={ticket.priority} />
              </div>
            </div>
            <div className="px-5 py-3">
              <p className="text-xs text-muted-foreground">{t('statusLabel')}</p>
              <div className="mt-1">
                <TicketStatusBadge status={ticket.status} />
              </div>
            </div>
            <div className="px-5 py-3">
              <p className="text-xs text-muted-foreground">{t('createdAt')}</p>
              <p className="mt-0.5 text-sm">
                {new Date(ticket.createdAt).toLocaleString()}
              </p>
            </div>
          </div>
        </Card>

        {/* Sağ — Mesaj dizisi */}
        <Card className="flex min-w-0 flex-1 flex-col gap-0 p-0">
          <div className="border-b border-border/60 px-6 py-4">
            <h2 className="text-sm font-semibold text-muted-foreground">{t('message')}</h2>
          </div>
          <div className="flex flex-col gap-5 p-6">
            {/* Partner mesajı */}
            <div className="flex gap-3">
              <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted">
                <Building2 className="size-4 text-muted-foreground" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="rounded-lg rounded-tl-sm bg-muted px-4 py-3 text-sm whitespace-pre-wrap">
                  {ticket.message}
                </div>
              </div>
            </div>

            {/* Admin yanıtı */}
            {ticket.adminResponse ? (
              <div className="flex gap-3">
                <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10">
                  <ShieldCheck className="size-4 text-primary" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="mb-1 text-xs font-medium text-muted-foreground">
                    {t('adminResponse')}
                  </p>
                  <div className="rounded-lg rounded-tl-sm bg-primary/5 px-4 py-3 text-sm whitespace-pre-wrap">
                    {ticket.adminResponse}
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">{t('noResponse')}</p>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
