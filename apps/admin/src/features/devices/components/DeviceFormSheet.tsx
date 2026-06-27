import {
  DEVICE_STATUS_LABEL,
} from '@/lib/labels';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  DEVICE_STATUS_VALUES,
  DeviceStatus,
} from '@repo/types';
import {
  Button,
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  Input,
  Marker,
  MarkerContent,
  SearchableSelect,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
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
import { deviceCreateSchema, type DeviceCreateInput } from '../schemas/deviceSchema';
import type { AdminDevice } from '../types/deviceTypes';
import { useFirms } from '@/features/firms/hooks/useFirms';


interface DeviceFormSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  device?: AdminDevice | null;
  loading?: boolean;
  onCreate: (values: DeviceCreateInput) => void;
  onUpdate?: (values: DeviceCreateInput) => void;
}

const DEFAULTS: DeviceCreateInput = {
  deviceCode: '',
  status: DeviceStatus.Unknown,
  targetEndpoint: '',
};

export function DeviceFormSheet({
  open,
  onOpenChange,
  device,
  loading,
  onCreate,
  onUpdate,
}: DeviceFormSheetProps) {
  const isEdit = !!device;
  const { data: firms = [] } = useFirms();

  const form = useForm<DeviceCreateInput>({
    resolver: zodResolver(deviceCreateSchema),
    defaultValues: DEFAULTS,
  });

  useEffect(() => {
    if (!open) return;
    form.reset(
      device
        ? {
            deviceCode: device.deviceCode,
            status: device.status,
            targetEndpoint: device.targetEndpoint ?? '',
            assignedToFirmId:
              device.assignedToFirmId
                ? (device.assignedToFirmId as { _id: string })._id
                : undefined,
          }
        : DEFAULTS,
    );
  }, [open, device, form]);

  function handleSubmit(values: DeviceCreateInput) {
    if (isEdit && onUpdate) onUpdate(values);
    else onCreate(values);
  }

  const firmOptions = firms.map((f) => ({ value: f._id, label: f.name }));

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="inset-y-3 right-3 h-auto gap-0 rounded-md p-0 sm:max-w-lg"
      >
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(handleSubmit)}
            className="flex h-full flex-col"
          >
            <SheetHeader>
              <SheetTitle>{isEdit ? 'Cihazı Düzenle' : 'Yeni Cihaz'}</SheetTitle>
              <SheetDescription>
                {isEdit
                  ? 'Cihaz kimliğini ve durumunu güncelleyin.'
                  : 'Yeni cihaz kodu girin. Konfigürasyon OTA & Firmware sayfasından atanır.'}
              </SheetDescription>
            </SheetHeader>

            <SheetBody className="space-y-0 py-0 px-0">
              {/* ── Kimlik ── */}
              <Marker variant="separator" className="px-6">
                <MarkerContent className="text-xs font-semibold uppercase tracking-wider">
                  Kimlik
                </MarkerContent>
              </Marker>
              <section className="space-y-4 px-6 pb-5 pt-4">
                <div className="grid gap-x-4 gap-y-4 sm:grid-cols-2">
                  <FormField
                    control={form.control}
                    name="deviceCode"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Cihaz Kodu</FormLabel>
                        <FormControl>
                          <Input placeholder="STM32-SN-XXXX" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="status"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Durum</FormLabel>
                        <Select value={field.value ?? ''} onValueChange={field.onChange}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Seçin" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {DEVICE_STATUS_VALUES.map((v) => (
                              <SelectItem key={v} value={v}>
                                {DEVICE_STATUS_LABEL[v]}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </section>

              {/* ── Bağlantı ── */}
              <Marker variant="separator" className="px-6">
                <MarkerContent className="text-xs font-semibold uppercase tracking-wider">
                  Bağlantı
                </MarkerContent>
              </Marker>
              <section className="space-y-4 px-6 pb-5 pt-4">
                <FormField
                  control={form.control}
                  name="targetEndpoint"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Hedef Endpoint</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="https://api.firma.com/telemetry"
                          {...field}
                          value={field.value ?? ''}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="assignedToFirmId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Firmaya Ata</FormLabel>
                      <FormControl>
                        <SearchableSelect
                          options={firmOptions}
                          value={field.value ?? ''}
                          onChange={field.onChange}
                          placeholder="Firma seçin (opsiyonel)"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </section>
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
