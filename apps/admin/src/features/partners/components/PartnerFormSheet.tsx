import { zodResolver } from '@hookform/resolvers/zod';
import { Copy, Eye, EyeOff, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';
import {
  Button,
  FieldLabel,
  Form,
  FormControl,
  FormField,
  FormItem,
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
  partnerCreateSchema,
  partnerEditSchema,
  type PartnerCreateInput,
  type PartnerEditInput,
} from '../schemas/partnerSchema';
import type { PartnerListItem } from '../types/partnerTypes';

interface PartnerFormSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  partner?: PartnerListItem | null;
  loading?: boolean;
  onCreate: (values: PartnerCreateInput) => void;
  onUpdate?: (values: PartnerEditInput) => void;
}

const CREATE_DEFAULTS: PartnerCreateInput = {
  name: '',
  contactFirstName: '',
  contactLastName: '',
  email: '',
  phone: '',
  password: '',
};

const PASSWORD_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';

/** Partner için okunabilir, yeterince güçlü geçici şifre üretir (8 karakter). */
function generateTempPassword(length = 8) {
  const bytes = crypto.getRandomValues(new Uint32Array(length));
  return Array.from(bytes, (n) => PASSWORD_CHARS[n % PASSWORD_CHARS.length]).join('');
}

/** "Ad Soyad" → ilk kelime ad, kalanı soyad */
function splitContactName(contactName?: string) {
  const parts = (contactName ?? '').trim().split(/\s+/).filter(Boolean);
  return {
    contactFirstName: parts[0] ?? '',
    contactLastName: parts.slice(1).join(' '),
  };
}

export function PartnerFormSheet({
  open,
  onOpenChange,
  partner,
  loading,
  onCreate,
  onUpdate,
}: PartnerFormSheetProps) {
  const isEdit = !!partner;
  const [showPassword, setShowPassword] = useState(false);

  const form = useForm<PartnerCreateInput | PartnerEditInput>({
    resolver: zodResolver(isEdit ? partnerEditSchema : partnerCreateSchema),
    defaultValues: CREATE_DEFAULTS,
  });

  // Sheet her açıldığında şifre tekrar gizlenir (effect yerine render sırasında türetilir).
  const [prevOpen, setPrevOpen] = useState(open);
  if (open !== prevOpen) {
    setPrevOpen(open);
    if (open) setShowPassword(false);
  }

  // Form'u dialog açılırken sıfırla (kapanışta değil)
  useEffect(() => {
    if (!open) return;
    if (partner) {
      const { contactFirstName, contactLastName } = splitContactName(partner.contactName);
      form.reset({
        name: partner.name,
        contactFirstName,
        contactLastName,
        email: partner.email,
        phone: partner.phone ?? '',
      });
    } else {
      form.reset({ ...CREATE_DEFAULTS, password: generateTempPassword() });
    }
  }, [open, partner, form]);

  function handleSubmit(values: PartnerCreateInput | PartnerEditInput) {
    if (isEdit && onUpdate) {
      onUpdate(values as PartnerEditInput);
    } else {
      onCreate(values as PartnerCreateInput);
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
              <SheetTitle>{isEdit ? 'Partneryı Düzenle' : 'Yeni Partner'}</SheetTitle>
              <SheetDescription>
                {isEdit
                  ? 'Partner ve yetkili kişi bilgilerini güncelleyin.'
                  : 'Partner ve yetkili kişi bilgilerini girin. Partner bu bilgilerle giriş yapıp profilini tamamlar.'}
              </SheetDescription>
            </SheetHeader>

            <SheetBody className="space-y-4 px-6 py-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FieldLabel hint="Partnernın resmi/ticari unvanı. Sistem genelinde ve partner girişinde bu isim gösterilir.">
                      Partner Adı
                    </FieldLabel>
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
                      <FieldLabel hint="Partner adına sisteme giriş yapıp işlem yapacak yetkili kişinin adı.">
                        Yetkili Adı
                      </FieldLabel>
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
                      <FieldLabel hint="Partner adına sisteme giriş yapıp işlem yapacak yetkili kişinin soyadı.">
                        Yetkili Soyadı
                      </FieldLabel>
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
                      <FieldLabel hint="Partnernın giriş yaparken kullanacağı e-posta adresi. Aynı zamanda bildirimlerin gönderileceği adrestir.">
                        E-posta
                      </FieldLabel>
                      <FormControl>
                        <Input type="email" placeholder="ornek@partner.com" {...field} />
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
                      <FieldLabel hint="Yetkili kişiye ulaşmak için kullanılacak telefon numarası.">
                        Telefon
                      </FieldLabel>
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
                      <FieldLabel hint="Partnernın ilk girişte kullanacağı geçici şifre. Otomatik üretilir; partner girişten sonra bunu değiştirebilir. Kaydetmeden önce kopyalayıp partnerya iletmeyi unutma.">
                        Geçici Şifre
                      </FieldLabel>
                      <FormControl>
                        <div className="relative">
                          <Input
                            type={showPassword ? 'text' : 'password'}
                            placeholder="••••••••"
                            className="pr-20 font-mono"
                            {...field}
                          />
                          <div className="absolute right-1 top-1/2 flex -translate-y-1/2 items-center">
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="size-7 text-muted-foreground"
                              onClick={() => field.onChange(generateTempPassword())}
                              tabIndex={-1}
                              aria-label="Yeni şifre üret"
                            >
                              <RefreshCw className="size-4" />
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="size-7 text-muted-foreground"
                              onClick={() => {
                                void navigator.clipboard.writeText(field.value);
                                toast.success('Şifre kopyalandı');
                              }}
                              tabIndex={-1}
                              aria-label="Şifreyi kopyala"
                            >
                              <Copy className="size-4" />
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="size-7 text-muted-foreground"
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
