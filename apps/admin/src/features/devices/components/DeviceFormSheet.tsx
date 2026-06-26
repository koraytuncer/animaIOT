import {
  DEVICE_PROTOCOL_LABEL,
  DEVICE_STATUS_LABEL,
  DEVICE_TARGET_TYPE_LABEL,
  FIRMWARE_MODE_LABEL,
} from '@/lib/labels';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  DEVICE_PROTOCOL_VALUES,
  DEVICE_STATUS_VALUES,
  DEVICE_TARGET_TYPE_VALUES,
  DeviceProtocol,
  DeviceStatus,
  DeviceTargetType,
  FIRMWARE_MODE_VALUES,
  FirmwareMode,
} from '@repo/types';
import {
  Button,
  Checkbox,
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  Input,
  Marker,
  MarkerContent,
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
  firmwareVersion: '',
  status: DeviceStatus.Unknown,
  protocol: DeviceProtocol.Http,
  targetType: DeviceTargetType.Http,
  targetEndpoint: '',
  firmwareMode: FirmwareMode.Manual,
  otaEnabled: false,
  intervalSec: 3600,
  lora: {},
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
            firmwareVersion: device.firmwareVersion ?? '',
            status: device.status,
            protocol: device.protocol,
            targetType: device.targetType,
            targetEndpoint: device.targetEndpoint ?? '',
            firmwareMode: device.firmwareMode,
            otaEnabled: device.otaEnabled,
            intervalSec: device.intervalSec,
            lora: device.lora ?? {},
          }
        : DEFAULTS,
    );
  }, [open, device, form]);

  const watchProtocol = form.watch('protocol');

  function handleSubmit(values: DeviceCreateInput) {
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
          <form
            onSubmit={form.handleSubmit(handleSubmit)}
            className="flex h-full flex-col"
          >
            <SheetHeader>
              <SheetTitle>{isEdit ? 'Cihazı Düzenle' : 'Yeni Cihaz'}</SheetTitle>
              <SheetDescription>
                Cihaz kimliği, haberleşme ve firmware ayarlarını tanımlayın.
              </SheetDescription>
            </SheetHeader>

            <SheetBody className="space-y-0 py-0 px-0">
              {/* ── Kimlik ── */}
              <Marker variant="separator" className="px-6">
                <MarkerContent className="text-xs font-semibold uppercase tracking-wider">
                  Kimlik
                </MarkerContent>
              </Marker>
              <section className="space-y-4 px-6 pb-5">
                <div className="grid gap-x-4 gap-y-4 sm:grid-cols-2">
                  <FormField
                    control={form.control}
                    name="deviceCode"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Cihaz Kodu</FormLabel>
                        <FormControl>
                          <Input placeholder="STM32-SN-XXXX" {...field} disabled={isEdit} />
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

              {/* ── Haberleşme ── */}
              <Marker variant="separator" className="px-6">
                <MarkerContent className="text-xs font-semibold uppercase tracking-wider">
                  Haberleşme
                </MarkerContent>
              </Marker>
              <section className="space-y-4 px-6 pb-5">
                <div className="grid gap-x-4 gap-y-4 sm:grid-cols-2">
                  <FormField
                    control={form.control}
                    name="protocol"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Protokol</FormLabel>
                        <Select value={field.value ?? ''} onValueChange={field.onChange}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Seçin" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {DEVICE_PROTOCOL_VALUES.map((v) => (
                              <SelectItem key={v} value={v}>
                                {DEVICE_PROTOCOL_LABEL[v]}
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
                    name="targetType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Hedef Tipi</FormLabel>
                        <Select value={field.value ?? ''} onValueChange={field.onChange}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Seçin" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {DEVICE_TARGET_TYPE_VALUES.map((v) => (
                              <SelectItem key={v} value={v}>
                                {DEVICE_TARGET_TYPE_LABEL[v]}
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
                    name="targetEndpoint"
                    render={({ field }) => (
                      <FormItem className="sm:col-span-2">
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
                    name="intervalSec"
                    render={({ field }) => (
                      <FormItem className="sm:max-w-[200px]">
                        <FormLabel>Gönderim Aralığı (sn)</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            min={60}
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
              </section>

              {/* ── LoRa — yalnızca protokol LoRa ise ── */}
              {watchProtocol === DeviceProtocol.Lora && (
                <>
                  <Marker variant="separator" className="px-6">
                    <MarkerContent className="text-xs font-semibold uppercase tracking-wider">
                      LoRa Ayarları
                    </MarkerContent>
                  </Marker>
                  <section className="space-y-4 px-6 pb-5">
                    <div className="grid gap-x-4 gap-y-4 sm:grid-cols-3">
                      <FormField
                        control={form.control}
                        name="lora.gateway"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Gateway</FormLabel>
                            <FormControl>
                              <Input placeholder="GW-01" {...field} value={field.value ?? ''} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="lora.frequency"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Frekans (MHz)</FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                placeholder="868"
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
                        name="lora.spreadingFactor"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Spreading Factor</FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                placeholder="7"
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
                  </section>
                </>
              )}

              {/* ── Firmware ── */}
              <Marker variant="separator" className="px-6">
                <MarkerContent className="text-xs font-semibold uppercase tracking-wider">
                  Firmware
                </MarkerContent>
              </Marker>
              <section className="space-y-4 px-6 pb-5">
                <div className="grid gap-x-4 gap-y-4 sm:grid-cols-2">
                  <FormField
                    control={form.control}
                    name="firmwareMode"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Firmware Modu</FormLabel>
                        <Select value={field.value ?? ''} onValueChange={field.onChange}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Seçin" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {FIRMWARE_MODE_VALUES.map((v) => (
                              <SelectItem key={v} value={v}>
                                {FIRMWARE_MODE_LABEL[v]}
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
                    name="firmwareVersion"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Firmware Versiyonu</FormLabel>
                        <FormControl>
                          <Input placeholder="1.0.0" {...field} value={field.value ?? ''} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="otaEnabled"
                    render={({ field }) => (
                      <FormItem className="flex items-center gap-2 self-end pb-2.5">
                        <FormControl>
                          <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                        </FormControl>
                        <FormLabel className="!mt-0">OTA Etkin</FormLabel>
                      </FormItem>
                    )}
                  />
                </div>
              </section>
            </SheetBody>

            <SheetFooter className="flex-row justify-end">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                İptal
              </Button>
              <Button type="submit" disabled={loading}>
                {loading ? 'Kaydediliyor…' : 'Kaydet'}
              </Button>
            </SheetFooter>
          </form>
        </Form>
      </SheetContent>
    </Sheet>
  );
}
