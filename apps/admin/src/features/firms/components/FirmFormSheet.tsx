import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff } from 'lucide-react';
import {
  Button,
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  Input,
  Sheet,
  SheetBody,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@repo/ui';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import {
  firmCreateSchema,
  firmEditSchema,
  type FirmCreateInput,
  type FirmEditInput,
} from '../schemas/firmSchema';
import type { FirmaListItem } from '../types/firmTypes';

interface FirmFormSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  firm?: FirmaListItem | null;
  loading?: boolean;
  onCreate: (values: FirmCreateInput) => void;
  onUpdate?: (values: FirmEditInput) => void;
}

const CREATE_DEFAULTS: FirmCreateInput = {
  name: '',
  contactFirstName: '',
  contactLastName: '',
  email: '',
  phone: '',
  password: '',
};

/** "Ad Soyad" → ilk kelime ad, kalanı soyad */
function splitContactName(contactName?: string) {
  const parts = (contactName ?? '').trim().split(/\s+/).filter(Boolean);
  return {
    contactFirstName: parts[0] ?? '',
    contactLastName: parts.slice(1).join(' '),
  };
}

export function FirmFormSheet({
  open,
  onOpenChange,
  firm,
  loading,
  onCreate,
  onUpdate,
}: FirmFormSheetProps) {
  const isEdit = !!firm;
  const [showPassword, setShowPassword] = useState(false);

  const form = useForm<FirmCreateInput | FirmEditInput>({
    resolver: zodResolver(isEdit ? firmEditSchema : firmCreateSchema),
    defaultValues: CREATE_DEFAULTS,
  });

  // Form'u dialog açılırken sıfırla (kapanışta değil)
  useEffect(() => {
    if (!open) return;
    setShowPassword(false);
    if (firm) {
      const { contactFirstName, contactLastName } = splitContactName(firm.contactName);
      form.reset({
        name: firm.name,
        contactFirstName,
        contactLastName,
        email: firm.email,
        phone: firm.phone ?? '',
      });
    } else {
      form.reset(CREATE_DEFAULTS);
    }
  }, [open, firm, form]);

  function handleSubmit(values: FirmCreateInput | FirmEditInput) {
    if (isEdit && onUpdate) {
      onUpdate(values as FirmEditInput);
    } else {
      onCreate(values as FirmCreateInput);
    }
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
              <SheetTitle>{isEdit ? 'Firmayı Düzenle' : 'Yeni Firma'}</SheetTitle>
              <SheetDescription>
                {isEdit
                  ? 'Firma ve yetkili kişi bilgilerini güncelleyin.'
                  : 'Firma ve yetkili kişi bilgilerini girin. Firma bu bilgilerle giriş yapıp profilini tamamlar.'}
              </SheetDescription>
            </SheetHeader>

            <SheetBody className="space-y-4 px-6 py-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Firma Adı</FormLabel>
                    <FormControl>
                      <Input placeholder="Demo Hayvancılık A.Ş." {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid gap-x-4 gap-y-4 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="contactFirstName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Yetkili Adı</FormLabel>
                      <FormControl>
                        <Input placeholder="Ad" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="contactLastName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Yetkili Soyadı</FormLabel>
                      <FormControl>
                        <Input placeholder="Soyad" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid gap-x-4 gap-y-4 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>E-posta</FormLabel>
                      <FormControl>
                        <Input type="email" placeholder="ornek@firma.com" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Telefon</FormLabel>
                      <FormControl>
                        <Input placeholder="+90 5XX XXX XX XX" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {!isEdit && (
                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Geçici Şifre</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Input
                            type={showPassword ? 'text' : 'password'}
                            placeholder="••••••••"
                            className="pr-10"
                            {...field}
                          />
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="absolute right-1 top-1/2 size-7 -translate-y-1/2 text-muted-foreground"
                            onClick={() => setShowPassword((v) => !v)}
                            tabIndex={-1}
                            aria-label={showPassword ? 'Şifreyi gizle' : 'Şifreyi göster'}
                          >
                            {showPassword ? (
                              <EyeOff className="size-4" />
                            ) : (
                              <Eye className="size-4" />
                            )}
                          </Button>
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}
            </SheetBody>

            <SheetFooter className="flex-row justify-end">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                İptal
              </Button>
              <Button type="submit" loading={loading}>
                Kaydet
              </Button>
            </SheetFooter>
          </form>
        </Form>
      </SheetContent>
    </Sheet>
  );
}
