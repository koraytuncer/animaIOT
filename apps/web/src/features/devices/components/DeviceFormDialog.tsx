import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { zodResolver } from '@hookform/resolvers/zod';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { deviceCreateSchema, type DeviceCreateValues } from '../schemas/deviceSchema';

const MOCK_DEVICES = [
  { code: 'ESP32-SENSOR-001', label: 'ESP32 Sensör Modülü #1' },
  { code: 'ESP32-SENSOR-002', label: 'ESP32 Sensör Modülü #2' },
];

interface DeviceFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  loading?: boolean;
  showTrigger?: boolean;
  onCreate: (values: DeviceCreateValues) => void;
}

export function DeviceFormDialog({
  open,
  onOpenChange,
  loading,
  showTrigger = true,
  onCreate,
}: DeviceFormDialogProps) {
  const { t } = useTranslation('devices');
  const form = useForm<DeviceCreateValues>({
    resolver: zodResolver(deviceCreateSchema),
    defaultValues: { deviceCode: '' },
  });

  useEffect(() => {
    if (open) {
      form.reset({ deviceCode: '' });
    }
  }, [open, form]);

  function handleSubmit(values: DeviceCreateValues) {
    onCreate(values);
    form.reset();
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
                  <FormLabel>{t('device')}</FormLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder={t('devicePlaceholder')} />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {MOCK_DEVICES.map((d) => (
                        <SelectItem key={d.code} value={d.code}>
                          {d.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type="submit" disabled={loading}>
                {t('common:actions.save')}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
