import { usePartners } from '@/features/partners/hooks/usePartners';
import {
  DEVICE_STATUS_LABEL,
  HARDWARE_TYPES,
} from '@/lib/labels';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  DEVICE_STATUS_VALUES,
  DeviceStatus,
} from '@repo/types';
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
  cn,
} from '@repo/ui';
import { useEffect, useState } from 'react';
import { useForm, type UseFormReturn, type FieldValues } from 'react-hook-form';
import {
  deviceCreateSchema,
  deviceBulkCreateSchema,
  type DeviceCreateInput,
  type DeviceBulkCreateInput,
} from '../schemas/deviceSchema';
import type { AdminDevice } from '../types/deviceTypes';


interface DeviceFormSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  device?: AdminDevice | null;
  loading?: boolean;
  onCreate: (values: DeviceCreateInput) => void;
  onBulkCreate: (values: DeviceBulkCreateInput) => void;
  onUpdate?: (values: DeviceCreateInput) => void;
}

const DEFAULTS: DeviceCreateInput = {
  deviceCode: '',
  hardwareId: '',
  hardwareType: '',
  status: DeviceStatus.Offline,
  targetEndpoint: '',
};

export function DeviceFormSheet({
  open,
  onOpenChange,
  device,
  loading,
  onCreate,
  onBulkCreate,
  onUpdate,
}: DeviceFormSheetProps) {
  const isEdit = !!device;
  const { data: partners = [] } = usePartners();
  const [internalMode, setInternalMode] = useState<'single' | 'bulk'>('single');
  const [prevOpen, setPrevOpen] = useState(open);

  if (open !== prevOpen) {
    setPrevOpen(open);
    if (open) {
      setInternalMode('single');
    }
  }

  const mode = isEdit ? 'single' : internalMode;

  const singleForm = useForm<DeviceCreateInput>({
    resolver: zodResolver(deviceCreateSchema),
    defaultValues: DEFAULTS,
  });

  const bulkForm = useForm<DeviceBulkCreateInput>({
    resolver: zodResolver(deviceBulkCreateSchema),
    defaultValues: {
      prefix: 'HYO',
      batchCode: 'A26',
      count: 1,
      targetEndpoint: '',
      assignedToPartnerId: '',
      hardwareType: '',
    },
  });

  useEffect(() => {
    if (!open) return;
    if (device) {
      singleForm.reset({
        deviceCode: device.deviceCode,
        hardwareId: device.hardwareId ?? '',
        hardwareType: device.hardwareType ?? '',
        status: device.status,
        targetEndpoint: device.targetEndpoint ?? '',
        assignedToPartnerId: device.assignedToPartnerId
          ? (device.assignedToPartnerId as { _id: string })._id
          : undefined,
      });
    } else {
      singleForm.reset(DEFAULTS);
      bulkForm.reset({
        prefix: 'HYO',
        batchCode: 'A26',
        count: 1,
        targetEndpoint: '',
        assignedToPartnerId: undefined,
        hardwareType: undefined,
      });
    }
  }, [open, device, singleForm, bulkForm]);

  function handleSingleSubmit(values: DeviceCreateInput) {
    if (isEdit && onUpdate) onUpdate(values);
    else onCreate(values);
  }

  function handleBulkSubmit(values: DeviceBulkCreateInput) {
    onBulkCreate(values);
  }

  const partnerOptions = partners.map((f) => ({ code: f._id, label: f.name }));

  const activeForm = mode === 'single' ? singleForm : bulkForm;
  const onSubmit = mode === 'single'
    ? singleForm.handleSubmit(handleSingleSubmit)
    : bulkForm.handleSubmit(handleBulkSubmit);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="inset-y-3 right-3 h-auto gap-0 rounded-md p-0 sm:max-w-lg"
      >
        <Form {...(activeForm as unknown as UseFormReturn<FieldValues>)}>
          <form
            onSubmit={onSubmit}
            className="flex h-full flex-col"
          >
            <SheetHeader>
              <SheetTitle>{isEdit ? 'Cihazı Düzenle' : 'Yeni Cihaz'}</SheetTitle>
              <SheetDescription>
                {isEdit
                  ? 'Cihaz kimliğini ve durumunu güncelleyin.'
                  : 'Yeni cihaz tanımlayın veya otomatik parti/toplu üretin.'}
              </SheetDescription>
            </SheetHeader>

            {!isEdit && (
              <div className="px-6 pt-4">
                <div className="flex rounded-md bg-muted p-1">
                  <button
                    type="button"
                    className={cn(
                      "flex-1 rounded-sm px-3 py-1.5 text-sm font-medium transition-all cursor-pointer",
                      mode === 'single'
                        ? "bg-background text-foreground shadow-sm font-semibold"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                    onClick={() => setInternalMode('single')}
                  >
                    Tekil Ekle
                  </button>
                  <button
                    type="button"
                    className={cn(
                      "flex-1 rounded-sm px-3 py-1.5 text-sm font-medium transition-all cursor-pointer",
                      mode === 'bulk'
                        ? "bg-background text-foreground shadow-sm font-semibold"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                    onClick={() => setInternalMode('bulk')}
                  >
                    Çoklu / Otomatik Üret
                  </button>
                </div>
              </div>
            )}

            <SheetBody className="space-y-0 py-0 px-0">
              {/* ── Kimlik (Tekil Mod) ── */}
              {mode === 'single' && (
                <section className="space-y-4 px-6 pb-5 pt-4">
                  {isEdit ? (
                    <div className="space-y-4">
                      <div className="grid gap-x-4 gap-y-4 sm:grid-cols-2">
                        <FormField
                          control={singleForm.control}
                          name="deviceCode"
                          render={({ field }) => (
                            <FormItem>
                              <FieldLabel hint="Cihazın benzersiz kimliği. Oluşturulduktan sonra değiştirilemez.">
                                Cihaz Kodu
                              </FieldLabel>
                              <FormControl>
                                <Input {...field} disabled className="bg-muted" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={singleForm.control}
                          name="hardwareId"
                          render={({ field }) => (
                            <FormItem>
                              <FieldLabel hint="Cihazın donanım çipinden okunan benzersiz kimlik. Cihaz ilk kez sunucuya bağlandığında otomatik eşleşir, elle girilmez.">
                                Donanım (Silikon) ID
                              </FieldLabel>
                              <FormControl>
                                <Input
                                  {...field}
                                  value={field.value || 'Eşleşme bekleniyor...'}
                                  disabled
                                  className="bg-muted font-mono text-xs"
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                      <FormField
                        control={singleForm.control}
                        name="hardwareType"
                        render={({ field }) => (
                          <FormItem>
                            <FieldLabel hint="Cihazın çip/model tipi — firmware sürümlerinin hangi cihazlarla uyumlu olduğunu belirlemek için kullanılır.">
                              Donanım Tipi
                            </FieldLabel>
                            <Select value={field.value ?? ''} onValueChange={field.onChange}>
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Seçin" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="">Seçilmedi</SelectItem>
                                {HARDWARE_TYPES.map(type => (
                                  <SelectItem key={type} value={type}>{type}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  ) : (
                    <div className="grid gap-x-4 gap-y-4 sm:grid-cols-2">
                      <FormField
                        control={singleForm.control}
                        name="deviceCode"
                        render={({ field }) => (
                          <FormItem>
                            <FieldLabel hint="Cihazın benzersiz kimliği. Oluşturulduktan sonra değiştirilemez.">
                              Cihaz Kodu
                            </FieldLabel>
                            <FormControl>
                              <Input placeholder="HYO-A26-0001" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={singleForm.control}
                        name="hardwareType"
                        render={({ field }) => (
                          <FormItem>
                            <FieldLabel hint="Cihazın çip/model tipi — firmware sürümlerinin hangi cihazlarla uyumlu olduğunu belirlemek için kullanılır. Sonradan da eklenebilir.">
                              Donanım Tipi (İsteğe Bağlı)
                            </FieldLabel>
                            <Select value={field.value ?? ''} onValueChange={field.onChange}>
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Seçin" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="">Seçilmedi</SelectItem>
                                {HARDWARE_TYPES.map(type => (
                                  <SelectItem key={type} value={type}>{type}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  )}

                  {isEdit && (
                    <FormField
                      control={singleForm.control}
                      name="status"
                      render={({ field }) => (
                        <FormItem>
                          <FieldLabel hint="Cihazın canlı bağlantı durumu. Cihaz telemetri gönderdikçe otomatik güncellenir, elle değiştirmek gerçek durumu yansıtmaz.">
                            Durum
                          </FieldLabel>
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
                  )}
                </section>
              )}

              {/* ── Kimlik (Toplu/Parti Modu) ── */}
              {mode === 'bulk' && (
                <section className="space-y-4 px-6 pb-5 pt-4">
                  <div className="grid gap-x-4 gap-y-4 grid-cols-3">
                    <FormField
                      control={bulkForm.control}
                      name="prefix"
                      render={({ field }) => (
                        <FormItem>
                          <FieldLabel hint="Üretilecek cihaz kodlarının başına eklenecek sabit önek (ör. HYO-A26-0001 kodundaki 'HYO').">
                            Önek
                          </FieldLabel>
                          <FormControl>
                            <Input placeholder="HYO" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={bulkForm.control}
                      name="batchCode"
                      render={({ field }) => (
                        <FormItem>
                          <FieldLabel hint="Bu üretim partisini tanımlayan kod (ör. A26). Cihaz kodunun ikinci parçasını oluşturur.">
                            Parti Kodu
                          </FieldLabel>
                          <FormControl>
                            <Input placeholder="A26" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={bulkForm.control}
                      name="count"
                      render={({ field }) => (
                        <FormItem>
                          <FieldLabel hint="Bu partide kaç adet cihaz kodu otomatik üretilsin.">
                            Miktar
                          </FieldLabel>
                          <FormControl>
                            <Input
                              type="number"
                              placeholder="1"
                              value={field.value}
                              onChange={(e) => field.onChange(parseInt(e.target.value, 10) || 1)}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <FormField
                    control={bulkForm.control}
                    name="hardwareType"
                    render={({ field }) => (
                      <FormItem>
                        <FieldLabel hint="Bu partideki tüm cihazlara atanacak çip/model tipi — firmware uyumluluğu için kullanılır. Sonradan da eklenebilir.">
                          Donanım Tipi (İsteğe Bağlı)
                        </FieldLabel>
                        <Select value={field.value ?? ''} onValueChange={field.onChange}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Seçin" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="">Seçilmedi</SelectItem>
                            {HARDWARE_TYPES.map(type => (
                              <SelectItem key={type} value={type}>{type}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </section>
              )}

              {/* ── Bağlantı & Atama (Ortak Alanlar) ── */}
              <section className="space-y-4 px-6 pb-5 pt-4 border-t border-border">
                <FormField
                  name="targetEndpoint"
                  render={({ field }) => (
                    <FormItem>
                      <FieldLabel hint="Cihazın telemetri verisini göndereceği URL. Boş bırakılırsa cihaz atandığı profildeki veya partnernın varsayılan endpoint'ini kullanır.">
                        Hedef Endpoint
                      </FieldLabel>
                      <FormControl>
                        <Input
                          placeholder="https://api.partner.com/telemetry"
                          {...field}
                          value={field.value ?? ''}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  name="assignedToPartnerId"
                  render={({ field }) => (
                    <FormItem>
                      <FieldLabel hint="Cihazın hangi partnerya ait olacağı. Boş bırakılırsa cihaz stokta (atanmamış) kalır.">
                        Partnerya Ata
                      </FieldLabel>
                      <FormControl>
                        <SearchableSelect
                          options={partnerOptions}
                          value={field.value ?? ''}
                          onValueChange={field.onChange}
                          placeholder="Partner seçin (opsiyonel)"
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
                {isEdit ? 'Kaydet' : mode === 'bulk' ? 'Toplu Üret' : 'Oluştur'}
              </Button>
            </SheetFooter>
          </form>
        </Form>
      </SheetContent>
    </Sheet>
  );
}
