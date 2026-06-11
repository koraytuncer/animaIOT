import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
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
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  deviceCreateSchema,
  deviceUpdateSchema,
  type DeviceCreateValues,
  type DeviceUpdateValues,
} from '../schemas/deviceSchema';
import type { Device, DeviceStatus } from '../types/deviceTypes';
import type { Farm } from '@/features/farms/types/farmTypes';

const STATUS_OPTIONS: { value: DeviceStatus; label: string }[] = [
  { value: 'online', label: 'Çevrimiçi' },
  { value: 'offline', label: 'Çevrimdışı' },
  { value: 'unknown', label: 'Bilinmiyor' },
];

interface DeviceFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  farms: Farm[];
  defaultFarmId?: string;
  device?: Device | null;
  loading?: boolean;
  onCreate: (values: DeviceCreateValues) => void;
  onUpdate: (values: DeviceUpdateValues) => void;
}

export function DeviceFormDialog({
  open,
  onOpenChange,
  farms,
  defaultFarmId,
  device,
  loading,
  onCreate,
  onUpdate,
}: DeviceFormDialogProps) {
  const isEdit = Boolean(device);

  const createForm = useForm<DeviceCreateValues>({
    resolver: zodResolver(deviceCreateSchema),
    defaultValues: { farmId: '', deviceCode: '', firmwareVersion: '', status: 'unknown' },
  });

  const updateForm = useForm<DeviceUpdateValues>({
    resolver: zodResolver(deviceUpdateSchema),
    defaultValues: { farmId: '', firmwareVersion: '', status: 'unknown' },
  });

  useEffect(() => {
    if (!open) return;
    if (device) {
      updateForm.reset({
        farmId: device.farmId,
        firmwareVersion: device.firmwareVersion ?? '',
        status: device.status,
      });
    } else {
      createForm.reset({
        farmId: defaultFarmId ?? '',
        deviceCode: '',
        firmwareVersion: '',
        status: 'unknown',
      });
    }
  }, [open, device, defaultFarmId, createForm, updateForm]);

  function handleCreateSubmit(values: DeviceCreateValues) {
    onCreate(values);
    createForm.reset();
  }

  function handleUpdateSubmit(values: DeviceUpdateValues) {
    onUpdate(values);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {!isEdit && (
        <DialogTrigger asChild>
          <Button>
            <Plus className="h-4 w-4" /> Yeni Cihaz
          </Button>
        </DialogTrigger>
      )}
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Cihazı Düzenle' : 'Yeni Cihaz'}</DialogTitle>
        </DialogHeader>

        {isEdit && device ? (
          <Form {...updateForm}>
            <form onSubmit={updateForm.handleSubmit(handleUpdateSubmit)} className="space-y-4">
              <div className="rounded-md border bg-muted/40 p-3 text-sm">
                <p className="text-muted-foreground">Cihaz Kodu</p>
                <p className="font-medium">{device.deviceCode}</p>
              </div>
              <FormField
                control={updateForm.control}
                name="farmId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Çiftlik</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Çiftlik seçin" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {farms.map((farm) => (
                          <SelectItem key={farm._id} value={farm._id}>
                            {farm.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={updateForm.control}
                name="firmwareVersion"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Firmware Sürümü</FormLabel>
                    <FormControl>
                      <Input placeholder="1.0.0" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={updateForm.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Durum</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Durum seçin" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {STATUS_OPTIONS.map((s) => (
                          <SelectItem key={s.value} value={s.value}>
                            {s.label}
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
                  Güncelle
                </Button>
              </DialogFooter>
            </form>
          </Form>
        ) : (
          <Form {...createForm}>
            <form onSubmit={createForm.handleSubmit(handleCreateSubmit)} className="space-y-4">
              <FormField
                control={createForm.control}
                name="farmId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Çiftlik</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Çiftlik seçin" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {farms.map((farm) => (
                          <SelectItem key={farm._id} value={farm._id}>
                            {farm.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={createForm.control}
                name="deviceCode"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Cihaz Kodu</FormLabel>
                    <FormControl>
                      <Input placeholder="ESP8266-001" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={createForm.control}
                name="firmwareVersion"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Firmware Sürümü</FormLabel>
                    <FormControl>
                      <Input placeholder="1.0.0" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={createForm.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Durum</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Durum seçin" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {STATUS_OPTIONS.map((s) => (
                          <SelectItem key={s.value} value={s.value}>
                            {s.label}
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
                  Kaydet
                </Button>
              </DialogFooter>
            </form>
          </Form>
        )}
      </DialogContent>
    </Dialog>
  );
}
