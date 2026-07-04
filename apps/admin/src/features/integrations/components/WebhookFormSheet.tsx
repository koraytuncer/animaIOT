import { zodResolver } from '@hookform/resolvers/zod';
import {
  Button,
  Checkbox,
  FieldLabel,
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  Input,
  Sheet,
  SheetBody,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@repo/ui';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { webhookCreateSchema, type WebhookCreateInput } from '../schemas/integrationSchema';
import type { Webhook } from '../types/integrationTypes';

interface WebhookFormSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  webhook?: Webhook | null;
  loading?: boolean;
  onCreate: (values: WebhookCreateInput) => void;
  onUpdate?: (values: WebhookCreateInput) => void;
}

const AVAILABLE_EVENTS = [
  'device.online',
  'device.offline',
  'telemetry.received',
  'alarm.triggered',
  'firmware.updated',
  'device.assigned',
  'device.unassigned',
];

const DEFAULTS: WebhookCreateInput = {
  name: '',
  url: '',
  events: [],
  isActive: true,
};

export function WebhookFormSheet({
  open,
  onOpenChange,
  webhook,
  loading,
  onCreate,
  onUpdate,
}: WebhookFormSheetProps) {
  const isEdit = !!webhook;
  const form = useForm<WebhookCreateInput>({
    resolver: zodResolver(webhookCreateSchema),
    defaultValues: DEFAULTS,
  });

  useEffect(() => {
    if (!open) return;
    form.reset(
      webhook
        ? {
            name: webhook.name,
            url: webhook.url,
            events: webhook.events,
            isActive: webhook.isActive,
          }
        : DEFAULTS,
    );
  }, [open, webhook, form]);

  function handleSubmit(values: WebhookCreateInput) {
    if (isEdit && onUpdate) onUpdate(values);
    else onCreate(values);
  }

  const selectedEvents = form.watch('events');

  function toggleEvent(event: string) {
    const current = form.getValues('events');
    if (current.includes(event)) {
      form.setValue('events', current.filter((e) => e !== event), { shouldValidate: true });
    } else {
      form.setValue('events', [...current, event], { shouldValidate: true });
    }
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="inset-y-3 right-3 h-auto gap-0 rounded-md p-0 sm:max-w-xl"
      >
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="flex h-full flex-col">
            <SheetHeader>
              <SheetTitle>{isEdit ? 'Webhook Düzenle' : 'Yeni Webhook'}</SheetTitle>
              <SheetDescription>
                Webhook URL ve event ayarlarını tanımlayın.
              </SheetDescription>
            </SheetHeader>

            <SheetBody className="space-y-4 px-6 py-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FieldLabel hint="Bu webhook'u listelerde tanımlamak için kullanılan isim; gönderilen isteği etkilemez.">
                      Webhook Adı
                    </FieldLabel>
                    <FormControl>
                      <Input placeholder="Telemetri Bildirimi" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="url"
                render={({ field }) => (
                  <FormItem>
                    <FieldLabel hint="Seçilen olaylar gerçekleştiğinde JSON payload'ın POST edileceği adres.">
                      URL
                    </FieldLabel>
                    <FormControl>
                      <Input placeholder="https://api.example.com/webhook" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="space-y-2">
                <FieldLabel hint="Bu webhook'un tetikleneceği olay türleri. Sadece işaretlenen olaylar gerçekleştiğinde istek gönderilir.">
                  Event'ler
                </FieldLabel>
                <div className="grid gap-2 sm:grid-cols-2">
                  {AVAILABLE_EVENTS.map((event) => (
                    <label
                      key={event}
                      className="flex items-center gap-2 rounded-md border border-border/60 px-3 py-2 text-sm cursor-pointer hover:bg-muted/50"
                    >
                      <Checkbox
                        checked={selectedEvents.includes(event)}
                        onCheckedChange={() => toggleEvent(event)}
                      />
                      <span className="font-mono text-xs">{event}</span>
                    </label>
                  ))}
                </div>
                {form.formState.errors.events && (
                  <p className="text-[0.8rem] font-medium text-destructive">
                    {form.formState.errors.events.message}
                  </p>
                )}
              </div>
              <FormField
                control={form.control}
                name="isActive"
                render={({ field }) => (
                  <FormItem className="flex items-center gap-2">
                    <FormControl>
                      <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                    </FormControl>
                    <FormLabel className="!mt-0">Aktif</FormLabel>
                  </FormItem>
                )}
              />
            </SheetBody>

            <SheetFooter className="flex-row justify-end">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                İptal
              </Button>
              <Button type="submit" loading={loading}>
                Kaydet
              </Button>
            </SheetFooter>
          </form>
        </Form>
      </SheetContent>
    </Sheet>
  );
}
