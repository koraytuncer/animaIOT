import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  DEVICE_PROTOCOL_VALUES,
  DEVICE_TARGET_TYPE_VALUES,
  FIRMWARE_MODE_VALUES,
  DeviceProtocol,
  DeviceTargetType,
  FirmwareMode,
} from '@repo/types';
import {
  DEVICE_PROTOCOL_LABEL,
  DEVICE_TARGET_TYPE_LABEL,
  FIRMWARE_MODE_LABEL,
} from '@/lib/labels';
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Separator,
  Sheet,
  SheetBody,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@repo/ui';
import type { ConfigProfile, ConfigProfileCreateInput } from '../types/configProfileTypes';

const profileFormSchema = z.object({
  profileName: z.string().min(1, 'Profil adı zorunlu'),
  description: z.string().optional(),
  protocol: z.enum(DEVICE_PROTOCOL_VALUES as [DeviceProtocol, ...DeviceProtocol[]]),
  targetType: z.enum(DEVICE_TARGET_TYPE_VALUES as [DeviceTargetType, ...DeviceTargetType[]]),
  targetEndpoint: z.string().optional(),
  intervalSec: z.number().min(60, 'En az 60 saniye olmalı'),
  firmwareMode: z.enum(FIRMWARE_MODE_VALUES as [FirmwareMode, ...FirmwareMode[]]),
  otaEnabled: z.boolean(),
  lora: z
    .object({
      gateway: z.string().optional(),
      frequency: z.number().optional(),
      spreadingFactor: z.number().optional(),
    })
    .optional(),
});

type ProfileFormValues = z.infer<typeof profileFormSchema>;

interface ConfigProfileFormSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  profile?: ConfigProfile | null;
  loading?: boolean;
  onSubmit: (values: ConfigProfileCreateInput) => void;
}

const DEFAULTS: ProfileFormValues = {
  profileName: '',
  description: '',
  protocol: 'http',
  targetType: 'http',
  targetEndpoint: '',
  intervalSec: 3600,
  firmwareMode: 'manual',
  otaEnabled: false,
  lora: {
    gateway: '',
    frequency: 868,
    spreadingFactor: 7,
  },
};

export function ConfigProfileFormSheet({
  open,
  onOpenChange,
  profile,
  loading,
  onSubmit,
}: ConfigProfileFormSheetProps) {
  const isEdit = !!profile;

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: DEFAULTS,
  });

  const watchProtocol = form.watch('protocol');

  useEffect(() => {
    if (!open) return;
    if (profile) {
      form.reset({
        profileName: profile.profileName,
        description: profile.description ?? '',
        protocol: profile.protocol,
        targetType: profile.targetType,
        targetEndpoint: profile.targetEndpoint ?? '',
        intervalSec: profile.intervalSec,
        firmwareMode: profile.firmwareMode,
        otaEnabled: profile.otaEnabled,
        lora: {
          gateway: profile.lora?.gateway ?? '',
          frequency: profile.lora?.frequency ?? 868,
          spreadingFactor: profile.lora?.spreadingFactor ?? 7,
        },
      });
    } else {
      form.reset(DEFAULTS);
    }
  }, [open, profile, form]);

  function handleFormSubmit(values: ProfileFormValues) {
    const payload: ConfigProfileCreateInput = {
      ...values,
      // LoRa ayarlarını sadece protocol lora ise ekle
      lora: values.protocol === DeviceProtocol.Lora ? values.lora : undefined,
    };
    onSubmit(payload);
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="inset-y-3 right-3 h-auto gap-0 rounded-md p-0 sm:max-w-lg flex flex-col"
      >
        <SheetHeader className="border-b px-6 py-4 shrink-0">
          <SheetTitle>{isEdit ? 'Profili Düzenle' : 'Yeni Profil Oluştur'}</SheetTitle>
          <SheetDescription>
            Cihazlara atanabilecek ortak konfigürasyon şablonunu tanımlayın.
          </SheetDescription>
        </SheetHeader>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(handleFormSubmit)}
            className="flex flex-col flex-1 min-h-0 overflow-hidden"
          >
            <SheetBody className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
              {/* Profil Adı */}
              <FormField
                control={form.control}
                name="profileName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Profil Adı</FormLabel>
                    <FormControl>
                      <Input placeholder="Örn: Standart Hızlı Telemetri" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Açıklama */}
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Açıklama</FormLabel>
                    <FormControl>
                      <Input placeholder="Bu profilin kullanım amacı..." {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Separator />

              <div className="grid grid-cols-2 gap-3">
                {/* Protokol */}
                <FormField
                  control={form.control}
                  name="protocol"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Protokol</FormLabel>
                      <Select value={field.value} onValueChange={field.onChange}>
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

                {/* Hedef Tipi */}
                <FormField
                  control={form.control}
                  name="targetType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Hedef Tipi</FormLabel>
                      <Select value={field.value} onValueChange={field.onChange}>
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
              </div>

              {/* Hedef Endpoint */}
              <FormField
                control={form.control}
                name="targetEndpoint"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Hedef Endpoint</FormLabel>
                    <FormControl>
                      <Input placeholder="https://api.firma.com/telemetry" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-2 gap-3">
                {/* Gönderim Aralığı */}
                <FormField
                  control={form.control}
                  name="intervalSec"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Gönderim Aralığı (sn)</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          min={60}
                          placeholder="3600"
                          {...field}
                          value={field.value}
                          onChange={(e) =>
                            field.onChange(
                              e.target.value === '' ? 3600 : e.target.valueAsNumber,
                            )
                          }
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Firmware Modu */}
                <FormField
                  control={form.control}
                  name="firmwareMode"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Firmware Modu</FormLabel>
                      <Select value={field.value} onValueChange={field.onChange}>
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
              </div>

              {/* OTA Etkin */}
              <FormField
                control={form.control}
                name="otaEnabled"
                render={({ field }) => (
                  <FormItem className="flex items-center gap-2 rounded-md border p-3">
                    <FormControl>
                      <Checkbox
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                    <FormLabel className="!mt-0 cursor-pointer font-normal">
                      OTA Güncellemelerini Etkinleştir
                    </FormLabel>
                  </FormItem>
                )}
              />

              {/* LoRa Ayarları */}
              {watchProtocol === DeviceProtocol.Lora && (
                <>
                  <Separator />
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    LoRa Ayarları
                  </p>
                  <div className="grid grid-cols-3 gap-3">
                    <FormField
                      control={form.control}
                      name="lora.gateway"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Gateway</FormLabel>
                          <FormControl>
                            <Input placeholder="GW-01" {...field} />
                          </FormControl>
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
                              value={field.value}
                              onChange={(e) =>
                                field.onChange(
                                  e.target.value === '' ? 868 : e.target.valueAsNumber,
                                )
                              }
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="lora.spreadingFactor"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>SF</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              placeholder="7"
                              {...field}
                              value={field.value}
                              onChange={(e) =>
                                field.onChange(
                                  e.target.value === '' ? 7 : e.target.valueAsNumber,
                                )
                              }
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                  </div>
                </>
              )}
            </SheetBody>

            <SheetFooter className="border-t bg-muted/30 px-6 py-3 shrink-0 flex flex-row items-center justify-end gap-2 space-y-0">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={loading}
              >
                İptal
              </Button>
              <Button type="submit" loading={loading}>
                {isEdit ? 'Güncelle' : 'Oluştur'}
              </Button>
            </SheetFooter>
          </form>
        </Form>
      </SheetContent>
    </Sheet>
  );
}
