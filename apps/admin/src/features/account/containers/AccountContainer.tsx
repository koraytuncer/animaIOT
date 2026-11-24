import { PAGE_HEADERS } from '@/lib/adminCopy';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Building2, Mail, User } from 'lucide-react';
import {
  Button,
  Card,
  ChangePasswordCard,
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  Input,
  PageHeader,
  Skeleton,
} from '@repo/ui';
import { InfoRow } from '@/components/common/InfoRow';
import { accountSchema, type AccountInput } from '../schemas/accountSchema';
import { useAccountProfile, useUpdateAccount } from '../hooks/useAccount';
import { useChangePassword } from '@/features/auth/hooks/useAuthMutations';

export function AccountContainer() {
  const { data: profile, isLoading } = useAccountProfile();
  const updateAccount = useUpdateAccount();
  const changePassword = useChangePassword();

  const form = useForm<AccountInput>({
    resolver: zodResolver(accountSchema),
    defaultValues: { firstName: '', lastName: '', phone: '' },
  });

  useEffect(() => {
    if (!profile) return;
    form.reset({
      firstName: profile.firstName,
      lastName: profile.lastName,
      phone: profile.phone ?? '',
    });
  }, [profile, form]);

  if (isLoading || !profile) {
    return (
      <div className="space-y-6 p-6 lg:p-8">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-64 w-full max-w-xl" />
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8">
      <PageHeader
        title={PAGE_HEADERS.account}
        description="Profil bilgilerinizi görüntüleyin ve güncelleyin."
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="gap-0 overflow-hidden bg-gradient-to-t from-primary/5 to-card lg:col-span-1">
          <div className="flex flex-col items-center gap-3 border-b border-border/60 p-6">
            <div className="flex size-16 items-center justify-center rounded-full bg-muted">
              <User className="size-8 text-muted-foreground" />
            </div>
            <div className="text-center">
              <p className="font-semibold">
                {profile.firstName} {profile.lastName}
              </p>
              <p className="text-sm text-muted-foreground">{profile.email}</p>
            </div>
          </div>
          <div className="divide-y divide-border/60 px-5 pb-2">
            <InfoRow label="E-posta" value={profile.email} />
            <InfoRow label="Hesap tipi" value="Yönetici" />
          </div>
        </Card>

        <Card className="lg:col-span-2">
          <div className="border-b border-border/60 px-6 py-4">
            <h2 className="flex items-center gap-2 text-base font-semibold">
              <Building2 className="size-4" />
              Profil Bilgileri
            </h2>
          </div>
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit((values) => updateAccount.mutate(values))}
              className="grid gap-4 p-6 sm:grid-cols-2"
            >
              <FormField
                control={form.control}
                name="firstName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Ad</FormLabel>
                    <FormControl>
                      <Input {...field} />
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
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormItem className="sm:col-span-2">
                <FormLabel>E-posta</FormLabel>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input value={profile.email} readOnly className="pl-9" />
                </div>
              </FormItem>
              <FormField
                control={form.control}
                name="phone"
                render={({ field }) => (
                  <FormItem className="sm:col-span-2">
                    <FormLabel>Telefon</FormLabel>
                    <FormControl>
                      <Input placeholder="+90 5xx xxx xx xx" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="sm:col-span-2">
                <Button type="submit" loading={updateAccount.isPending}>
                  Kaydet
                </Button>
              </div>
            </form>
          </Form>
        </Card>

        <ChangePasswordCard
          className="lg:col-span-2 lg:col-start-2"
          loading={changePassword.isPending}
          onSubmit={changePassword.mutateAsync}
        />
      </div>
    </div>
  );
}
