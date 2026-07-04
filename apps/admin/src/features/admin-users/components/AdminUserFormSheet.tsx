import { ADMIN_ROLE_LABEL } from '@/lib/labels';
import { zodResolver } from '@hookform/resolvers/zod';
import { ADMIN_ROLE_VALUES, AdminRole } from '@repo/types';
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
  Sheet,
  SheetBody,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@repo/ui';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import {
  adminUserCreateSchema,
  adminUserEditSchema,
  type AdminUserCreateInput,
  type AdminUserEditInput,
} from '../schemas/adminUserSchema';
import type { AdminUser } from '../types/adminUserTypes';

interface AdminUserFormSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user?: AdminUser | null;
  loading?: boolean;
  onCreate: (values: AdminUserCreateInput) => void;
  onUpdate?: (values: AdminUserEditInput) => void;
}

const CREATE_DEFAULTS: AdminUserCreateInput = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  role: AdminRole.Support,
  password: '',
};

const EDIT_DEFAULTS: AdminUserEditInput = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  role: AdminRole.Support,
};

export function AdminUserFormSheet({
  open,
  onOpenChange,
  user,
  loading,
  onCreate,
  onUpdate,
}: AdminUserFormSheetProps) {
  const isEdit = !!user;

  const form = useForm<AdminUserCreateInput | AdminUserEditInput>({
    resolver: zodResolver(isEdit ? adminUserEditSchema : adminUserCreateSchema),
    defaultValues: isEdit ? EDIT_DEFAULTS : CREATE_DEFAULTS,
  });

  useEffect(() => {
    if (!open) return;
    form.reset(
      user
        ? {
            firstName: user.firstName,
            lastName: user.lastName,
            email: user.email,
            phone: user.phone ?? '',
            role: user.role ?? AdminRole.Support,
          }
        : CREATE_DEFAULTS,
    );
  }, [open, user, form]);

  function handleSubmit(values: AdminUserCreateInput | AdminUserEditInput) {
    if (isEdit && onUpdate) {
      onUpdate(values as AdminUserEditInput);
    } else {
      onCreate(values as AdminUserCreateInput);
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
              <SheetTitle>{isEdit ? 'Kullanıcıyı Düzenle' : 'Yeni Kullanıcı'}</SheetTitle>
              <SheetDescription>
                Yönetici bilgilerini ve yetkilerini tanımlayın.
              </SheetDescription>
            </SheetHeader>

            <SheetBody className="space-y-4 px-6 py-4">
              <div className="grid gap-x-4 gap-y-4 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="firstName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Ad</FormLabel>
                      <FormControl>
                        <Input placeholder="Ad" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="lastName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Soyad</FormLabel>
                      <FormControl>
                        <Input placeholder="Soyad" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FieldLabel hint="Yöneticinin admin paneline giriş yaparken kullanacağı e-posta adresi.">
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
                    <FieldLabel hint="Yöneticiye ulaşmak için kullanılacak telefon numarası.">
                      Telefon
                    </FieldLabel>
                    <FormControl>
                      <Input placeholder="+90 5XX XXX XX XX" {...field} value={field.value ?? ''} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="role"
                render={({ field }) => (
                  <FormItem>
                    <FieldLabel hint="Yöneticinin sistemde yapabileceği işlemleri belirler: Süper Admin tüm yetkilere sahiptir, Destek ve Gözlemci daha kısıtlı erişime sahiptir.">
                      Rol
                    </FieldLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Seçin" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {ADMIN_ROLE_VALUES.map((v) => (
                          <SelectItem key={v} value={v}>
                            {ADMIN_ROLE_LABEL[v]}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              {!isEdit && (
                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FieldLabel hint="Yöneticinin ilk girişte kullanacağı şifre. Daha sonra kendi hesabından değiştirebilir.">
                        Şifre
                      </FieldLabel>
                      <FormControl>
                        <Input type="password" placeholder="••••••••" {...field} />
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
