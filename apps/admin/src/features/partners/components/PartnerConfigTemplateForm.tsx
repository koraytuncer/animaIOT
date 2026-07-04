import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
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
} from '@repo/ui';
import {
  DEVICE_PROTOCOL_VALUES,
  DEVICE_TARGET_TYPE_VALUES,
  FIRMWARE_MODE_VALUES,
} from '@repo/types';
import {
  DEVICE_PROTOCOL_LABEL,
  DEVICE_TARGET_TYPE_LABEL,
  FIRMWARE_MODE_LABEL,
} from '@/lib/labels';
import { partnerConfigSchema, type PartnerConfigInput } from '../schemas/partnerSchema';
import type { PartnerDeviceDefaults } from '../types/partnerTypes';

interface PartnerConfigTemplateFormProps {
  defaults?: PartnerDeviceDefaults;
  loading?: boolean;
  onSubmit: (values: PartnerConfigInput) => void;
}

export function PartnerConfigTemplateForm({
  defaults,
  loading,
  onSubmit,
}: PartnerConfigTemplateFormProps) {
  const form = useForm<PartnerConfigInput>({
    resolver: zodResolver(partnerConfigSchema),
    defaultValues: {
      protocol: defaults?.protocol,
      targetType: defaults?.targetType,
      targetEndpoint: defaults?.targetEndpoint ?? '',
      firmwareMode: defaults?.firmwareMode,
      intervalSec: defaults?.intervalSec ?? 3600,
      lora: defaults?.lora ?? {},
    },
  });

  useEffect(() => {
    form.reset({
      protocol: defaults?.protocol,
      targetType: defaults?.targetType,
      targetEndpoint: defaults?.targetEndpoint ?? '',
      firmwareMode: defaults?.firmwareMode,
      intervalSec: defaults?.intervalSec ?? 3600,
      lora: defaults?.lora ?? {},
    });
  }, [defaults, form]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Cihaz Config Şablonu</CardTitle>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-4 sm:grid-cols-2">
            <FormField
              control={form.control}
              name="protocol"
              render={({ field }) => (
                <FormItem>
                  <FieldLabel hint="Bu partnerya yeni cihaz eklenirken varsayılan olarak kullanılacak iletişim protokolü.">
                    Protokol
                  </FieldLabel>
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
                  <FieldLabel hint="Telemetri verisinin gönderileceği hedefin türü — Hedef Endpoint alanının nasıl yorumlanacağını belirler.">
                    Hedef Tipi
                  </FieldLabel>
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
                  <FieldLabel hint="Bu partnerya ait cihazların telemetri verisini göndereceği varsayılan URL. Cihaz bazında ayrıca override edilebilir.">
                    Hedef Endpoint
                  </FieldLabel>
                  <FormControl>
                    <Input placeholder="https://partner.com/api/telemetry" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="firmwareMode"
              render={({ field }) => (
                <FormItem>
                  <FieldLabel hint="Manuel: firmware sadece elle/USB ile güncellenir. OTA: cihazlar sunucuyu yoklayıp yeni sürümü uzaktan otomatik indirir.">
                    Firmware Modu
                  </FieldLabel>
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
              name="intervalSec"
              render={({ field }) => (
                <FormItem>
                  <FieldLabel hint="Bu partnerya ait cihazların telemetri verisini kaç saniyede bir göndereceği. En az 60 saniye olmalı.">
                    Gönderim Aralığı (sn)
                  </FieldLabel>
                  <FormControl>
                    <Input
                      type="number"
                      min={60}
                      {...field}
                      onChange={(e) => field.onChange(e.target.valueAsNumber)}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="sm:col-span-2 flex justify-end">
              <Button type="submit" loading={loading}>
                Kaydet
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
