import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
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
} from '@/components/ui/dialog';
import {
  deviceCreateSchema,
  deviceUpdateSchema,
  type DeviceCreateValues,
  type DeviceUpdateValues,
} from '../schemas/deviceSchema';
import type { Device, DeviceStatus } from '../types/deviceTypes';

const MOCK_DEVICES = [
  { code: 'ESP32-SENSOR-001', label: 'ESP32 Sensör Modülü #1' },
  { code: 'ESP32-SENSOR-002', label: 'ESP32 Sensör Modülü #2' },
];

const STATUS_OPTIONS: { value: DeviceStatus; label: string }[] = [
  { value: 'online', label: 'Çevrimiçi' },
  { value: 'offline', label: 'Çevrimdışı' },
  { value: 'unknown', label: 'Bilinmiyor' },
];

interface DeviceFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  device?: Device | null;
  loading?: boolean;
  showTrigger?: boolean;
  onCreateOpen?: () => void;
  onCreate: (values: DeviceCreateValues) => void;
  onUpdate: (values: DeviceUpdateValues) => void;
}

export function DeviceFormDialog({
  open,
  onOpenChange,
  device,
  loading,
  showTrigger = true,
  onCreateOpen,
  onCreate,
  onUpdate,
}: DeviceFormDialogProps) {
  const isEdit = Boolean(device);

  const createForm = useForm<DeviceCreateValues>({
    resolver: zodResolver(deviceCreateSchema),
    defaultValues: { deviceCode: '' },
  });

  const updateForm = useForm<DeviceUpdateValues>({
    resolver: zodResolver(deviceUpdateSchema),
    defaultValues: { status: 'unknown' },
  });

  useEffect(() => {
    if (!open) return;
    if (device) {
      updateForm.reset({ status: device.status });
    } else {
      createForm.reset({ deviceCode: '' });
    }
  }, [open, device, createForm, updateForm]);

  function handleCreateSubmit(values: DeviceCreateValues) {
    onCreate(values);
    createForm.reset();
  }

  function handleUpdateSubmit(values: DeviceUpdateValues) {
    onUpdate(values);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {showTrigger && (
        <Button
          type="button"
          onClick={() => {
            onCreateOpen?.();
            onOpenChange(true);
          }}
        >
          <Plus className="h-4 w-4" /> Yeni Cihaz
        </Button>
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
                name="deviceCode"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Cihaz</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Cihaz seçin" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {MOCK_DEVICES.map((d) => (
                          <SelectItem key={d.code} value={d.code}>
                            {d.label}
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
