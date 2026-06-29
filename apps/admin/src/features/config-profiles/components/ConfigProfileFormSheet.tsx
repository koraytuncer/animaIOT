import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  DEVICE_PROTOCOL_VALUES,
  DEVICE_TARGET_TYPE_VALUES,
  DeviceProtocol,
  DeviceTargetType,
  UpdatePolicy,
  UPDATE_POLICY_VALUES,
  UpdateChannel,
  UPDATE_CHANNEL_VALUES,
} from '@repo/types';
import {
  DEVICE_PROTOCOL_LABEL,
  DEVICE_TARGET_TYPE_LABEL,
  UPDATE_POLICY_LABEL,
  UPDATE_CHANNEL_LABEL,
} from '@/lib/labels';
import {
  Button,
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
  lora: z
    .object({
      gateway: z.string().optional(),
      frequency: z.number().optional(),
      spreadingFactor: z.number().optional(),
    })
    .optional(),
  mqtt: z
    .object({
      host: z.string().optional(),
      port: z.number().optional(),
      topic: z.string().optional(),
      username: z.string().optional(),
      password: z.string().optional(),
      qos: z.number().optional(),
    })
    .optional(),
  retry: z.number().min(0).optional(),
  timeoutSec: z.number().min(1).optional(),
  updatePolicy: z.enum(UPDATE_POLICY_VALUES as [UpdatePolicy, ...UpdatePolicy[]]),
  updateChannel: z.enum(UPDATE_CHANNEL_VALUES as [UpdateChannel, ...UpdateChannel[]]),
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
  lora: {
    gateway: '',
    frequency: 868,
    spreadingFactor: 7,
  },
  mqtt: {
    host: '',
    port: 1883,
    topic: '',
    username: '',
    password: '',
    qos: 0,
  },
  retry: 3,
  timeoutSec: 30,
  updatePolicy: UpdatePolicy.Manual,
  updateChannel: UpdateChannel.Stable,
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
        lora: {
          gateway: profile.lora?.gateway ?? '',
          frequency: profile.lora?.frequency ?? 868,
          spreadingFactor: profile.lora?.spreadingFactor ?? 7,
        },
        mqtt: {
          host: profile.mqtt?.host ?? '',
          port: profile.mqtt?.port ?? 1883,
          topic: profile.mqtt?.topic ?? '',
          username: profile.mqtt?.username ?? '',
          password: profile.mqtt?.password ?? '',
          qos: profile.mqtt?.qos ?? 0,
        },
        retry: profile.retry ?? 3,
        timeoutSec: profile.timeoutSec ?? 30,
        updatePolicy: profile.updatePolicy ?? UpdatePolicy.Manual,
        updateChannel: profile.updateChannel ?? UpdateChannel.Stable,
      });
    } else {
      form.reset(DEFAULTS);
    }
  }, [open, profile, form]);

  function handleFormSubmit(values: ProfileFormValues) {
    const payload: ConfigProfileCreateInput = {
      ...values,
      lora: values.protocol === DeviceProtocol.Lora ? values.lora : undefined,
      mqtt: values.protocol === DeviceProtocol.Mqtt ? values.mqtt : undefined,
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
            Cihazın çalışma ayarları ve OTA yazılım güncelleme politikası şablonu.
          </SheetDescription>
        </SheetHeader>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(handleFormSubmit)}
            className="flex flex-col flex-1 min-h-0 overflow-hidden"
          >
            <SheetBody className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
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

              <div className="grid grid-cols-3 gap-3">
                <FormField
                  control={form.control}
                  name="intervalSec"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Aralık (sn)</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          min={60}
                          {...field}
                          onChange={(e) => field.onChange(e.target.valueAsNumber || 3600)}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="retry"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Retry</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          min={0}
                          {...field}
                          onChange={(e) => field.onChange(e.target.valueAsNumber)}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="timeoutSec"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Timeout (sn)</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          min={1}
                          {...field}
                          onChange={(e) => field.onChange(e.target.valueAsNumber)}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </div>

              <Separator />
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                OTA & Yazılım Politikası
              </p>
              <div className="grid grid-cols-2 gap-3">
                <FormField
                  control={form.control}
                  name="updatePolicy"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Güncelleme Politikası</FormLabel>
                      <Select value={field.value} onValueChange={field.onChange}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Seçin" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {UPDATE_POLICY_VALUES.map((v) => (
                            <SelectItem key={v} value={v}>
                              {UPDATE_POLICY_LABEL[v]}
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
                  name="updateChannel"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Güncelleme Kanalı</FormLabel>
                      <Select value={field.value} onValueChange={field.onChange}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Seçin" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {UPDATE_CHANNEL_VALUES.map((v) => (
                            <SelectItem key={v} value={v}>
                              {UPDATE_CHANNEL_LABEL[v]}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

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
                          <FormLabel>Frekans</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              {...field}
                              onChange={(e) => field.onChange(e.target.valueAsNumber || 868)}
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
                              {...field}
                              onChange={(e) => field.onChange(e.target.valueAsNumber || 7)}
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                  </div>
                </>
              )}

              {watchProtocol === DeviceProtocol.Mqtt && (
                <>
                  <Separator />
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    MQTT Ayarları
                  </p>
                  <div className="grid grid-cols-2 gap-3">
                    <FormField
                      control={form.control}
                      name="mqtt.host"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Host</FormLabel>
                          <FormControl>
                            <Input {...field} />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="mqtt.port"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Port</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              {...field}
                              onChange={(e) => field.onChange(e.target.valueAsNumber || 1883)}
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="mqtt.topic"
                      render={({ field }) => (
                        <FormItem className="col-span-2">
                          <FormLabel>Topic</FormLabel>
                          <FormControl>
                            <Input {...field} />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                  </div>
                </>
              )}
            </SheetBody>

            <SheetFooter className="border-t bg-muted/30 px-6 py-3 shrink-0 flex flex-row items-center justify-end gap-2 space-y-0">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={loading}>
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
