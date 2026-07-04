import type { PartnerDevice } from '@/features/partner-devices/types/partnerDeviceTypes';
import { zodResolver } from '@hookform/resolvers/zod';
import { TICKET_PRIORITY_VALUES } from '@repo/types';
import {
  Button,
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
  Input,
  SearchableSelect,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  cn,
} from '@repo/ui';
import { MessageSquare, MonitorSmartphone } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { createTicketSchema, type CreateTicketInput } from '../schemas/ticketSchema';

type TicketType = 'device' | 'other';

interface CreateTicketDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  devices: PartnerDevice[];
  defaultDeviceId?: string;
  loading?: boolean;
  onCreate: (input: CreateTicketInput) => void;
}

export function CreateTicketDialog({
  open,
  onOpenChange,
  devices,
  defaultDeviceId,
  loading,
  onCreate,
}: CreateTicketDialogProps) {
  const { t } = useTranslation('tickets');
  const [ticketType, setTicketType] = useState<TicketType>('device');
  const [deviceError, setDeviceError] = useState(false);

  const form = useForm<CreateTicketInput>({
    resolver: zodResolver(createTicketSchema),
    defaultValues: { subject: '', message: '', deviceId: undefined, priority: 'normal' },
  });

  const selectedDeviceId = form.watch('deviceId');

  useEffect(() => {
    if (open) {
      setTicketType('device');
      setDeviceError(false);
      form.reset({ subject: '', message: '', deviceId: defaultDeviceId, priority: 'normal' });
      if (defaultDeviceId) {
        const device = devices.find((d) => d._id === defaultDeviceId);
        if (device) {
          form.setValue('subject', t('deviceTicketSubject', { deviceCode: device.deviceCode }));
        }
      }
    }
  }, [open, defaultDeviceId, devices, form, t]);

  function handleTypeChange(type: TicketType) {
    setTicketType(type);
    setDeviceError(false);
    form.setValue('subject', '');
    form.setValue('deviceId', undefined);
    form.clearErrors('subject');
  }

  function handleDeviceChange(deviceId: string) {
    form.setValue('deviceId', deviceId);
    setDeviceError(false);
    const device = devices.find((d) => d._id === deviceId);
    if (device) {
      form.setValue('subject', t('deviceTicketSubject', { deviceCode: device.deviceCode }));
    }
  }

  function handleSubmit(values: CreateTicketInput) {
    if (ticketType === 'device' && !values.deviceId) {
      setDeviceError(true);
      return;
    }
    onCreate(values);
  }

  const deviceOptions = devices.map((d) => ({ code: d._id, label: d.deviceCode }));

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{t('new')}</DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
            {/* Tür seçici */}
            <div className="grid grid-cols-2 gap-1.5 rounded-lg border p-1">
              <button
                type="button"
                onClick={() => handleTypeChange('device')}
                className={cn(
                  'flex items-center justify-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                  ticketType === 'device'
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                <MonitorSmartphone className="h-4 w-4 shrink-0" />
                {t('typeDevice')}
              </button>
              <button
                type="button"
                onClick={() => handleTypeChange('other')}
                className={cn(
                  'flex items-center justify-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                  ticketType === 'other'
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                <MessageSquare className="h-4 w-4 shrink-0" />
                {t('typeOther')}
              </button>
            </div>

            {/*
              Koşullu alan — cihaz select veya konu input.
              İki eleman aynı yükseklikte olmalı: SearchableSelect h-9 ile Input h-9 eşitlenir,
              FormItem space-y-2 ile device wrapper space-y-2 eşitlenir → dialog kaymaz.
            */}
            <div className="space-y-2">
              <label className="text-sm leading-none font-medium">
                {ticketType === 'device' ? t('device') : t('subject')}
              </label>

              {ticketType === 'device' ? (
                <>
                  <SearchableSelect
                    value={selectedDeviceId}
                    onValueChange={handleDeviceChange}
                    options={deviceOptions}
                    placeholder={t('deviceNone')}
                    className={cn('h-10', deviceError && 'border-destructive')}
                  />
                  {deviceError && (
                    <p className="text-destructive text-xs">{t('deviceRequired')}</p>
                  )}
                </>
              ) : (
                <FormField
                  control={form.control}
                  name="subject"
                  render={({ field }) => (
                    <>
                      <FormControl>
                        <Input placeholder={t('subjectPlaceholder')} {...field} />
                      </FormControl>
                      <FormMessage />
                    </>
                  )}
                />
              )}
            </div>

            {/* Mesaj */}
            <FormField
              control={form.control}
              name="message"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('message')}</FormLabel>
                  <FormControl>
                    <textarea
                      {...field}
                      rows={4}
                      placeholder={t('messagePlaceholder')}
                      className={cn(
                        'flex w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs outline-none',
                        'focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50',
                      )}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Öncelik */}
            <FormField
              control={form.control}
              name="priority"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('priorityLabel')}</FormLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {TICKET_PRIORITY_VALUES.map((p) => (
                        <SelectItem key={p} value={p}>
                          {t(`priority.${p}`)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button type="submit" loading={loading}>
                {t('create')}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
