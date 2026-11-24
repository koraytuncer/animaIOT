import { zodResolver } from '@hookform/resolvers/zod';
import {
  Button,
  FieldLabel,
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
  Input,
  Progress,
  Sheet,
  SheetBody,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  cn,
} from '@repo/ui';
import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { firmwareUploadSchema, type FirmwareUploadInput } from '../schemas/firmwareSchema';
import { HARDWARE_TYPES } from '@/lib/labels';

interface FirmwareUploadSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  loading?: boolean;
  /** Yükleme ilerlemesi (0-100); yükleme yokken null. */
  progress?: number | null;
  onUpload: (values: FirmwareUploadInput, file: File) => void;
}

const DEFAULTS: FirmwareUploadInput = {
  version: '',
  hardwareType: '',
  releaseNote: '',
  channel: 'stable',
  expectedSha256: '',
};

export function FirmwareUploadSheet({
  open,
  onOpenChange,
  loading,
  progress,
  onUpload,
}: FirmwareUploadSheetProps) {
  const form = useForm<FirmwareUploadInput>({
    resolver: zodResolver(firmwareUploadSchema),
    defaultValues: DEFAULTS,
  });
  const fileRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);

  const [prevOpen, setPrevOpen] = useState(open);

  // Seçili dosya ve form, sheet açılırken sıfırlanır (kapanışta değil).
  if (open !== prevOpen) {
    setPrevOpen(open);
    if (open) {
      setFile(null);
    }
  }

  useEffect(() => {
    if (open) {
      form.reset(DEFAULTS);
    }
  }, [open, form]);

  function handleSubmit(values: FirmwareUploadInput) {
    if (!file) return;
    onUpload(values, file);
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="inset-y-3 right-3 h-auto gap-0 rounded-md p-0 sm:max-w-xl"
      >
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="flex h-full flex-col">
            <SheetHeader>
              <SheetTitle>Yeni Firmware Yukle</SheetTitle>
              <SheetDescription>
                Firmware binary dosyasini yukleyin ve versiyon bilgilerini girin.
              </SheetDescription>
            </SheetHeader>

            <SheetBody className="space-y-4 px-6 py-4">
              <div className="grid gap-x-4 gap-y-4 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="version"
                  render={({ field }) => (
                    <FormItem>
                      <FieldLabel hint="Semantik sürüm numarası (ör. 1.0.0). Cihazlar bu değeri mevcut sürümleriyle karşılaştırarak güncelleme gerekip gerekmediğine karar verir.">
                        Versiyon
                      </FieldLabel>
                      <FormControl>
                        <Input placeholder="1.0.0" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="hardwareType"
                  render={({ field }) => (
                    <FormItem>
                      <FieldLabel hint="Bu firmware'in hangi donanım tipiyle uyumlu olduğu. Sadece aynı donanım tipindeki cihazlara dağıtılabilir.">
                        Donanim Tipi
                      </FieldLabel>
                      <Select value={field.value ?? ''} onValueChange={field.onChange}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Seçin" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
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
              <FormField
                control={form.control}
                name="expectedSha256"
                render={({ field }) => (
                  <FormItem>
                    <FieldLabel hint="Derleme çıktısının SHA-256 özeti. Girilirse sunucu yüklenen dosyayı bununla karşılaştırır; uyuşmazsa yükleme reddedilir. Boş bırakılabilir.">
                      Beklenen SHA-256 (opsiyonel)
                    </FieldLabel>
                    <FormControl>
                      <Input
                        placeholder="64 karakterlik hex özet"
                        className="font-mono text-xs"
                        autoComplete="off"
                        spellCheck={false}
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
                name="releaseNote"
                render={({ field }) => (
                  <FormItem>
                    <FieldLabel hint="Bu sürümde neyin değiştiğini açıklayan opsiyonel not. Sadece admin panelinde görünür, cihaza gönderilmez.">
                      Sürüm Notları
                    </FieldLabel>
                    <FormControl>
                      <textarea
                        placeholder="Bu güncelleme hakkında kısa bir açıklama..."
                        rows={3}
                        {...field}
                        value={field.value ?? ''}
                        className={cn(
                          'flex w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs outline-none',
                          'focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50',
                          'disabled:opacity-50',
                        )}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="space-y-2">
                <FieldLabel hint="Cihaza yüklenecek binary dosya (.bin/.hex/.fw). Cihazlar OTA sırasında bu dosyayı indirir.">
                  Firmware Dosyasi
                </FieldLabel>
                <Input
                  ref={fileRef}
                  type="file"
                  accept=".bin,.hex,.fw"
                  onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                />
                {file && (
                  <p className="text-xs text-muted-foreground">
                    {file.name} ({(file.size / 1024).toFixed(1)} KB)
                  </p>
                )}
                {loading && typeof progress === 'number' && (
                  <div className="flex items-center gap-2">
                    <Progress value={progress} className="flex-1" aria-label="Yükleme ilerlemesi" />
                    <span className="text-xs tabular-nums text-muted-foreground">%{progress}</span>
                  </div>
                )}
              </div>
            </SheetBody>

            <SheetFooter className="flex-row justify-end">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                İptal
              </Button>
              <Button type="submit" disabled={!file} loading={loading}>
                Yükle
              </Button>
            </SheetFooter>
          </form>
        </Form>
      </SheetContent>
    </Sheet>
  );
}
