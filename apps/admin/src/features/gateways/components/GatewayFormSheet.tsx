import { zodResolver } from '@hookform/resolvers/zod';
import {
  Button,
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
import { gatewayCreateSchema, type GatewayCreateInput } from '../schemas/gatewaySchema';
import type { Gateway } from '../types/gatewayTypes';

interface GatewayFormSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  gateway?: Gateway | null;
  loading?: boolean;
  onCreate: (values: GatewayCreateInput) => void;
  onUpdate?: (values: GatewayCreateInput) => void;
}

const DEFAULTS: GatewayCreateInput = {
  gatewayCode: '',
  name: '',
  frequency: 868,
};

export function GatewayFormSheet({
  open,
  onOpenChange,
  gateway,
  loading,
  onCreate,
  onUpdate,
}: GatewayFormSheetProps) {
  const isEdit = !!gateway;
  const form = useForm<GatewayCreateInput>({
    resolver: zodResolver(gatewayCreateSchema),
    defaultValues: DEFAULTS,
  });

  useEffect(() => {
    if (!open) return;
    form.reset(
      gateway
        ? {
            gatewayCode: gateway.gatewayCode,
            name: gateway.name,
            frequency: gateway.frequency,
            location: gateway.location ?? undefined,
          }
        : DEFAULTS,
    );
  }, [open, gateway, form]);

  function handleSubmit(values: GatewayCreateInput) {
    if (isEdit && onUpdate) onUpdate(values);
    else onCreate(values);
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
              <SheetTitle>{isEdit ? "Gateway'i Düzenle" : 'Yeni Gateway'}</SheetTitle>
              <SheetDescription>
                Gateway kimlik ve konum bilgilerini tanımlayın.
              </SheetDescription>
            </SheetHeader>

            <SheetBody className="space-y-4 px-6 py-4">
              <div className="grid gap-x-4 gap-y-4 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="gatewayCode"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Gateway Kodu</FormLabel>
                      <FormControl>
                        <Input placeholder="GW-001" {...field} disabled={isEdit} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Ad</FormLabel>
                      <FormControl>
                        <Input placeholder="Ana İstasyon" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <FormField
                control={form.control}
                name="frequency"
                render={({ field }) => (
                  <FormItem className="sm:max-w-[200px]">
                    <FormLabel>Frekans (MHz)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min={1}
                        {...field}
                        onChange={(e) => field.onChange(e.target.valueAsNumber)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="grid gap-x-4 gap-y-4 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="location.lat"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Enlem</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          step="any"
                          placeholder="39.9334"
                          {...field}
                          value={field.value ?? ''}
                          onChange={(e) => field.onChange(e.target.valueAsNumber)}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="location.lng"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Boylam</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          step="any"
                          placeholder="32.8597"
                          {...field}
                          value={field.value ?? ''}
                          onChange={(e) => field.onChange(e.target.valueAsNumber)}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <FormField
                control={form.control}
                name="location.address"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Adres</FormLabel>
                    <FormControl>
                      <Input placeholder="İstasyon adresi" {...field} value={field.value ?? ''} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </SheetBody>

            <SheetFooter className="flex-row justify-end">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                İptal
              </Button>
              <Button type="submit" disabled={loading}>
                {loading ? 'Kaydediliyor...' : 'Kaydet'}
              </Button>
            </SheetFooter>
          </form>
        </Form>
      </SheetContent>
    </Sheet>
  );
}
