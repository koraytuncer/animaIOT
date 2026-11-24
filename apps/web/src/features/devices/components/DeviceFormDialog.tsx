import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { zodResolver } from '@hookform/resolvers/zod';
import { Plus } from 'lucide-react';
import {
  Button,
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  Input,
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@repo/ui';
import { deviceClaimSchema, type DeviceClaimValues } from '../schemas/deviceSchema';

interface DeviceFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  loading?: boolean;
  showTrigger?: boolean;
  onCreate: (values: DeviceClaimValues) => void;
}

export function DeviceFormDialog({
  open,
  onOpenChange,
  loading,
  showTrigger = true,
  onCreate,
}: DeviceFormDialogProps) {
  const { t } = useTranslation('devices');
  const form = useForm<DeviceClaimValues>({
    resolver: zodResolver(deviceClaimSchema),
    defaultValues: { deviceCode: '', pairingCode: '' },
  });

  useEffect(() => {
    if (open) {
      form.reset({ deviceCode: '', pairingCode: '' });
    }
  }, [open, form]);

  function handleSubmit(values: DeviceClaimValues) {
    onCreate({
      ...values,
      pairingCode: values.pairingCode.trim().toUpperCase(),
    });
    // Form burada sıfırlanmaz: istek başarısız olursa girilen değerler korunur; reset dialog açılırken yapılır.
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {showTrigger && (
        <Button type="button" onClick={() => onOpenChange(true)}>
          <Plus className="h-4 w-4" /> {t('new')}
        </Button>
      )}
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t('newTitle')}</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="deviceCode"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('deviceCode')}</FormLabel>
                  <FormControl>
                    <Input placeholder={t('deviceCodePlaceholder')} {...field} />
                  </FormControl>
                  <FormDescription>{t('deviceCodeHint')}</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="pairingCode"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('pairingCode')}</FormLabel>
                  <FormControl>
                    <Input
                      autoComplete="off"
                      placeholder={t('pairingCodePlaceholder')}
                      className="font-mono uppercase tracking-widest"
                      maxLength={8}
                      {...field}
                      onChange={(e) => field.onChange(e.target.value.toUpperCase())}
                    />
                  </FormControl>
                  <FormDescription>{t('pairingCodeHint')}</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type="submit" loading={loading}>
                {t('claimAction')}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
