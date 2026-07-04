import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  DEVICE_PROTOCOL_VALUES,
  DEVICE_TARGET_TYPE_VALUES,
  DeviceProtocol,
  UpdatePolicy,
  UPDATE_POLICY_VALUES,
  UpdateChannel,
  UPDATE_CHANNEL_VALUES,
} from '@repo/types';
import { profileFormSchema, type ProfileFormValues } from '../schemas/configProfileSchema';
import {
  DEVICE_PROTOCOL_LABEL,
  DEVICE_TARGET_TYPE_LABEL,
  UPDATE_POLICY_LABEL,
  UPDATE_CHANNEL_LABEL,
} from '@/lib/labels';
import {
  Button,
  FieldLabel,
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
                    <FieldLabel hint="Bu profili cihaz listesinde ve atama ekranlarında tanımlamak için kullanılan isim.">
                      Profil Adı
                    </FieldLabel>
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
                    <FieldLabel hint="Opsiyonel not — bu profilin hangi senaryo veya cihaz grubu için oluşturulduğunu hatırlatır.">
                      Açıklama
                    </FieldLabel>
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
                      <FieldLabel hint="Cihazın sunucuyla haberleşirken kullandığı iletişim protokolü (HTTP/HTTPS/MQTT/LoRa).">
                        Protokol
                      </FieldLabel>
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
                      <FieldLabel hint="Telemetri verisinin gönderileceği hedefin türü — Hedef Endpoint alanının nasıl yorumlanacağını belirler.">
                        Hedef Tipi
                      </FieldLabel>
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
                    <FieldLabel hint="Cihazın telemetri verisini göndereceği tam URL. MQTT seçiliyse bu alan yerine aşağıdaki MQTT ayarları kullanılır.">
                      Hedef Endpoint
                    </FieldLabel>
                    <FormControl>
                      <Input placeholder="https://api.partner.com/telemetry" {...field} />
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
                      <FieldLabel hint="Cihazın telemetri verisini kaç saniyede bir göndereceği. En az 60 saniye olmalı.">
                        Aralık (sn)
                      </FieldLabel>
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
                      <FieldLabel hint="Gönderim başarısız olduğunda cihazın kaç kez yeniden deneyeceği.">
                        Retry
                      </FieldLabel>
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
                      <FieldLabel hint="Sunucudan yanıt beklenirken cihazın en fazla kaç saniye bekleyeceği; bu süre aşılırsa istek zaman aşımına uğrar.">
                        Timeout (sn)
                      </FieldLabel>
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
                      <FieldLabel hint="Kapalı: hiç güncelleme yok. Manuel (USB): sadece elle/USB ile güncellenir. OTA: cihaz sunucuyu düzenli yoklar ve yeni sürüm varsa uzaktan otomatik indirip yükler.">
                        Güncelleme Politikası
                      </FieldLabel>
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
                      <FieldLabel hint="Cihazın hangi firmware yayın kanalını takip edeceği. Stable: test edilmiş kararlı sürümler. Beta/Dev: henüz yayınlanmamış, test amaçlı sürümler.">
                        Güncelleme Kanalı
                      </FieldLabel>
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
                          <FieldLabel hint="Cihazın bağlanacağı LoRa gateway'inin tanımlayıcı kodu.">
                            Gateway
                          </FieldLabel>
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
                          <FieldLabel hint="LoRa haberleşme frekansı (MHz). Bölgeye göre değişir (ör. Avrupa'da 868 MHz).">
                            Frekans
                          </FieldLabel>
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
                          <FieldLabel hint="Spreading Factor (SF7–SF12): yükseldikçe menzil artar ama veri hızı düşer ve enerji tüketimi artar.">
                            SF
                          </FieldLabel>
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
                          <FieldLabel hint="MQTT broker'ının adresi (hostname veya IP).">
                            Host
                          </FieldLabel>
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
                          <FieldLabel hint="MQTT broker'ının port numarası (varsayılan 1883, TLS için genelde 8883).">
                            Port
                          </FieldLabel>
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
                          <FieldLabel hint="Cihazın telemetri verisini yayınlayacağı MQTT topic yolu.">
                            Topic
                          </FieldLabel>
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
