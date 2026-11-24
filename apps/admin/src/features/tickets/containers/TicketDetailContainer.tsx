import { DetailPageLayout } from '@/components/common/DetailPageLayout';
import { NO_PERMISSION_HINT, usePermission } from '@/hooks/usePermission';
import { InfoRow } from '@/components/common/InfoRow';
import { TICKET_PRIORITY_LABEL, TICKET_STATUS_LABEL } from '@/lib/labels';
import { ROUTES } from '@/routes/paths';
import {
  TICKET_PRIORITY_VALUES,
  TICKET_STATUS_VALUES,
  type TicketPriority,
  type TicketStatus,
} from '@repo/types';
import {
  Button,
  Card,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Skeleton,
  cn,
} from '@repo/ui';
import { Building2, Send, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useRespondTicket, useTickets } from '../hooks/useTickets';
import { formatDateTime } from '@/lib/date';

export function TicketDetailContainer() {
  const { id = '' } = useParams<{ id: string }>();
  const { data: tickets = [], isLoading } = useTickets();
  const respond = useRespondTicket();
  // Destek taleplerini support + admin + superadmin yönetir; observer salt okur.
  const { canManageTickets } = usePermission();

  const ticket = tickets.find((t) => t._id === id) ?? null;
  const [reply, setReply] = useState('');

  // Track previous ID and response to adjust state during render
  const [prevTicketId, setPrevTicketId] = useState<string | null>(null);
  const [prevAdminResponse, setPrevAdminResponse] = useState<string | null | undefined>(undefined);

  if (ticket && (ticket._id !== prevTicketId || ticket.adminResponse !== prevAdminResponse)) {
    setPrevTicketId(ticket._id);
    setPrevAdminResponse(ticket.adminResponse);
    setReply(ticket.adminResponse ?? '');
  }

  if (isLoading) {
    return (
      <div className="space-y-6 p-6 lg:p-8">
        <Skeleton className="h-8 w-48" />
        <div className="flex flex-col gap-6 lg:flex-row">
          <Skeleton className="h-72 w-full lg:w-80" />
          <Skeleton className="h-96 flex-1" />
        </div>
      </div>
    );
  }
  if (!ticket) return null;

  const hasResponse = !!ticket.adminResponse;

  // Durum/öncelik tek başına anında kaydedilir
  function patch(input: { status?: TicketStatus; priority?: TicketPriority }) {
    respond.mutate({ id, input });
  }

  function sendReply() {
    const text = reply.trim();
    if (!text) return;
    respond.mutate({
      id,
      input: {
        adminResponse: text,
        // İlk yanıtta talep açıksa otomatik "İşlemde"ye al
        ...(ticket?.status === 'open' ? { status: 'in_progress' as TicketStatus } : {}),
      },
    });
  }

  return (
    <DetailPageLayout
      title="Talep Detayı"
      backTo={ROUTES.tickets}
      sidebar={
        <Card className="gap-0 overflow-hidden p-0">
          <div className="divide-y divide-border/60 px-5 py-1">
            <InfoRow label="Partner" value={ticket.partnerId?.name ?? '—'} />
            <InfoRow label="E-posta" value={ticket.partnerId?.email ?? '—'} />
            <InfoRow label="Cihaz" value={ticket.deviceId?.deviceCode ?? '—'} />
            <InfoRow label="Oluşturulma" value={formatDateTime(ticket.createdAt)} />
            <InfoRow label="Durum" value={TICKET_STATUS_LABEL[ticket.status]} />
          </div>
          <div className="space-y-4 border-t border-border/60 p-5">
            <div className="space-y-2">
              <Label>Durum</Label>
              <Select
                value={ticket.status}
                onValueChange={(v) => patch({ status: v as TicketStatus })}
                disabled={respond.isPending || !canManageTickets}
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {TICKET_STATUS_VALUES.map((v) => (
                    <SelectItem key={v} value={v}>
                      {TICKET_STATUS_LABEL[v]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Öncelik</Label>
              <Select
                value={ticket.priority}
                onValueChange={(v) => patch({ priority: v as TicketPriority })}
                disabled={respond.isPending || !canManageTickets}
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {TICKET_PRIORITY_VALUES.map((v) => (
                    <SelectItem key={v} value={v}>
                      {TICKET_PRIORITY_LABEL[v]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </Card>
      }
    >
      <Card className="flex flex-col gap-0 p-0">
        {/* Konu başlığı */}
        <div className="border-b border-border/60 px-6 py-4">
          <h2 className="text-base font-semibold">{ticket.subject}</h2>
        </div>

        {/* Sohbet akışı */}
        <div className="flex flex-col gap-5 p-6">
          {/* Partner mesajı */}
          <div className="flex gap-3">
            <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted">
              <Building2 className="size-4 text-muted-foreground" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="mb-1 flex items-center gap-2">
                <span className="text-sm font-medium">{ticket.partnerId?.name ?? 'Partner'}</span>
                <span className="text-xs text-muted-foreground">
                  {formatDateTime(ticket.createdAt)}
                </span>
              </div>
              <div className="rounded-lg rounded-tl-sm bg-muted px-4 py-3 text-sm whitespace-pre-wrap">
                {ticket.message}
              </div>
            </div>
          </div>

          {/* Admin yanıtı (varsa) — partner mesajıyla aynı düzen */}
          {hasResponse && (
            <div className="flex gap-3">
              <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10">
                <ShieldCheck className="size-4 text-primary" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="mb-1 flex items-center gap-2">
                  <span className="text-sm font-medium">Admin</span>
                </div>
                <div className="rounded-lg rounded-tl-sm bg-primary/5 px-4 py-3 text-sm whitespace-pre-wrap">
                  {ticket.adminResponse}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Yanıt kutusu */}
        <div className="border-t border-border/60 p-4">
          <Label htmlFor="reply" className="mb-2 block">
            {hasResponse ? 'Yanıtı düzenle' : 'Admin yanıtı'}
          </Label>
          <textarea
            id="reply"
            rows={3}
            value={reply}
            disabled={respond.isPending || !canManageTickets}
            onChange={(e) => setReply(e.target.value)}
            placeholder="Yanıtınızı yazın..."
            className={cn(
              'flex w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs outline-none',
              'focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50',
              'disabled:opacity-50',
            )}
          />
          <div className="mt-3 flex justify-end">
            <Button
              className="gap-2"
              onClick={sendReply}
              disabled={respond.isPending || !reply.trim() || !canManageTickets}
              title={!canManageTickets ? NO_PERMISSION_HINT : undefined}
            >
              <Send className="h-4 w-4" />
              {respond.isPending ? 'Gönderiliyor…' : hasResponse ? 'Yanıtı güncelle' : 'Gönder'}
            </Button>
          </div>
        </div>
      </Card>
    </DetailPageLayout>
  );
}
