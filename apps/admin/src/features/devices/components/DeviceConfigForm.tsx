import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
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
import { deviceConfigSchema, type DeviceConfigInput } from '../schemas/deviceSchema';
import type { AdminDevice } from '../types/deviceTypes';

interface DeviceConfigFormProps {
  device: AdminDevice;
  loading?: boolean;
  onSubmit: (values: DeviceConfigInput) => void;
}

export function DeviceConfigForm({ device, loading, onSubmit }: DeviceConfigFormProps) {
  const form = useForm<DeviceConfigInput>({
    resolver: zodResolver(deviceConfigSchema),
    defaultValues: {
      protocol: device.protocol,
      targetType: device.targetType,
      targetEndpoint: device.targetEndpoint ?? '',
      firmwareMode: device.firmwareMode,
      otaEnabled: device.otaEnabled,
      intervalSec: device.intervalSec,
      lora: device.lora ?? {},
    },
  });

  useEffect(() => {
    form.reset({
      protocol: device.protocol,
      targetType: device.targetType,
      targetEndpoint: device.targetEndpoint ?? '',
      firmwareMode: device.firmwareMode,
      otaEnabled: device.otaEnabled,
      intervalSec: device.intervalSec,
      lora: device.lora ?? {},
    });
  }, [device, form]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Cihaz Konfigürasyonu</CardTitle>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-4 sm:grid-cols-2">
            <FormField
              control={form.control}
              name="protocol"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Protokol</FormLabel>
                  <Select value={field.value ?? ''} onValueChange={field.onChange}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue />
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
                        <SelectValue />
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
                    <Input {...field} />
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
                  <FormLabel>Firmware Modu</FormLabel>
                  <Select value={field.value ?? ''} onValueChange={field.onChange}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue />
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
                  <FormLabel>Gönderim Aralığı (sn)</FormLabel>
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
            <FormField
              control={form.control}
              name="otaEnabled"
              render={({ field }) => (
                <FormItem className="flex items-center gap-2 sm:col-span-2">
                  <FormControl>
                    <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                  </FormControl>
                  <FormLabel className="!mt-0">OTA Etkin</FormLabel>
                </FormItem>
              )}
            />
            <div className="sm:col-span-2 flex justify-end">
              <Button type="submit" disabled={loading}>
                Kaydet
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
