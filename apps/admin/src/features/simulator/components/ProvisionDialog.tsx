import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Button,
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@repo/ui';
import { usePartners } from '@/features/partners/hooks/usePartners';
import type { ProvisionPayload } from '../services/simulatorControlService';

const provisionSchema = z.object({
  prefix: z.string().trim().min(1, 'Prefix zorunlu'),
  batch: z.string().trim().min(1, 'Parti kodu zorunlu'),
  count: z.number().int().min(1, 'En az 1').max(500, 'En fazla 500'),
  hw: z.string().trim().min(1, 'Donanim tipi zorunlu'),
  partnerId: z.string().optional(),
});

// `count` z.coerce kullandığı için formun girdi tipi (unknown) ile çıktı tipi (number) farklıdır.
type ProvisionFormInput = z.input<typeof provisionSchema>;
type ProvisionValues = z.output<typeof provisionSchema>;

const NONE_PARTNER = '__none__';

interface ProvisionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  loading?: boolean;
  onSubmit: (payload: ProvisionPayload) => void;
}

export function ProvisionDialog({ open, onOpenChange, loading, onSubmit }: ProvisionDialogProps) {
  const { data: partners = [] } = usePartners();

  const form = useForm<ProvisionFormInput, unknown, ProvisionValues>({
    resolver: zodResolver(provisionSchema),
    defaultValues: { prefix: 'HYO', batch: 'A26', count: 5, hw: 'ESP32', partnerId: NONE_PARTNER },
  });

  // Dialog acilirken formu sifirla (CLAUDE.md: reset acilista)
  useEffect(() => {
    if (open) {
      form.reset({ prefix: 'HYO', batch: 'A26', count: 5, hw: 'ESP32', partnerId: NONE_PARTNER });
    }
  }, [open, form]);

  function handleSubmit(values: ProvisionValues) {
    onSubmit({
      prefix: values.prefix,
      batch: values.batch,
      count: values.count,
      hw: values.hw,
      partnerId: values.partnerId && values.partnerId !== NONE_PARTNER ? values.partnerId : undefined,
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Sanal Cihaz Uret</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <FormField
                control={form.control}
                name="prefix"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Prefix (partner)</FormLabel>
                    <FormControl>
                      <Input placeholder="HYO" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="batch"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Parti (batch)</FormLabel>
                    <FormControl>
                      <Input placeholder="A26" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <FormField
                control={form.control}
                name="count"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Adet</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min={1}
                        max={500}
                        {...field}
                        value={field.value as number | string}
                        onChange={(e) => field.onChange(Number(e.target.value))}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="hw"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Donanim Tipi</FormLabel>
                    <FormControl>
                      <Input placeholder="ESP32 / STM32" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="partnerId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Partner (opsiyonel)</FormLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Partner secilmedi" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value={NONE_PARTNER}>Partner secilmedi</SelectItem>
                      {partners.map((f) => (
                        <SelectItem key={f._id} value={f._id}>
                          {f.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormDescription>
                    Cihaz kodu: <span className="font-mono">{`${form.watch('prefix')}-${form.watch('batch')}-0001...`}</span>
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button type="submit" loading={loading}>
                Uret
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
