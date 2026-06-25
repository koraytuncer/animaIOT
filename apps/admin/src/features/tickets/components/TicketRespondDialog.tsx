import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Button,
  cn,
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@repo/ui';
import { TICKET_STATUS_VALUES, TICKET_PRIORITY_VALUES } from '@repo/types';
import { TICKET_STATUS_LABEL, TICKET_PRIORITY_LABEL } from '@/lib/labels';
import { ticketRespondSchema, type TicketRespondInput } from '../schemas/ticketSchema';
import type { AdminTicket } from '../types/ticketTypes';

interface TicketRespondDialogProps {
  ticket: AdminTicket | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  loading?: boolean;
  onSubmit: (input: TicketRespondInput) => void;
}

export function TicketRespondDialog({
  ticket,
  open,
  onOpenChange,
  loading,
  onSubmit,
}: TicketRespondDialogProps) {
  const form = useForm<TicketRespondInput>({
    resolver: zodResolver(ticketRespondSchema),
    defaultValues: { adminResponse: '', status: undefined, priority: undefined },
  });

  useEffect(() => {
    if (!open || !ticket) return;
    form.reset({
      adminResponse: ticket.adminResponse ?? '',
      status: ticket.status,
      priority: ticket.priority,
    });
  }, [open, ticket, form]);

  if (!ticket) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Yanıtla: {ticket.subject}</DialogTitle>
        </DialogHeader>
        <div className="space-y-1.5">
          <p className="text-sm text-muted-foreground">{ticket.message}</p>
          <p className="text-xs text-muted-foreground">
            {ticket.firmaId?.name} · {new Date(ticket.createdAt).toLocaleDateString('tr-TR')}
            {ticket.deviceId && ` · ${ticket.deviceId.deviceCode}`}
          </p>
        </div>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="adminResponse"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Admin Yanıtı</FormLabel>
                  <FormControl>
                    <textarea
                      {...field}
                      rows={4}
                      disabled={loading}
                      placeholder="Yanıtınızı yazın..."
                      className={cn(
                        'flex w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs outline-none',
                        'focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50',
                        'disabled:opacity-50',
                      )}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Durum</FormLabel>
                    <Select value={field.value ?? ''} onValueChange={field.onChange} disabled={loading}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {TICKET_STATUS_VALUES.map((v) => (
                          <SelectItem key={v} value={v}>
                            {TICKET_STATUS_LABEL[v]}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="priority"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Öncelik</FormLabel>
                    <Select value={field.value ?? ''} onValueChange={field.onChange} disabled={loading}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {TICKET_PRIORITY_VALUES.map((v) => (
                          <SelectItem key={v} value={v}>
                            {TICKET_PRIORITY_LABEL[v]}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <DialogFooter>
              <Button type="submit" disabled={loading}>
                {loading ? 'Gönderiliyor…' : 'Gönder'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
