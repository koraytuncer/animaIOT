import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { zodResolver } from '@hookform/resolvers/zod';
import { Building2, MapPin, Receipt, User } from 'lucide-react';
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Input,
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  PageHeader,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Avatar,
  AvatarFallback,
} from '@repo/ui';
import { FarmLocationFields } from '@/features/cities/components/FarmLocationFields';
import { useCities } from '@/features/cities/hooks/useCities';
import { formatFarmLocation } from '@/features/cities/types/cityTaxonomyTypes';
import { settingsSchema, type SettingsInput } from '../schemas/authSchema';
import type { AuthUser } from '../types/authTypes';

interface SettingsFormProps {
  user: AuthUser;
  loading?: boolean;
  onSubmit: (input: SettingsInput) => void;
  /** Düzenleme alanının altında gösterilecek ek bölüm (ör. parola değiştirme). */
  children?: React.ReactNode;
}

function initials(name: string) {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0]![0]}${parts[1]![0]}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase() || '?';
}

function InfoRow({ label, value }: { label: string; value?: string }) {
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <span className="text-sm font-medium text-muted-foreground">{label}</span>
      <span className="text-right text-sm font-semibold">
        {value?.trim() || <span className="text-muted-foreground/40">—</span>}
      </span>
    </div>
  );
}

export function SettingsForm({ user, loading, onSubmit, children }: SettingsFormProps) {
  const { t } = useTranslation('auth');
  const { t: tf } = useTranslation('farms');
  const { data: cityTaxonomy } = useCities(user.companyCountryCode ?? 'TR', false);

  const form = useForm<SettingsInput>({
    resolver: zodResolver(settingsSchema),
    defaultValues: {
      firstName: user.firstName,
      lastName: user.lastName,
      phone: user.phone ?? '',
      accountType: user.accountType ?? 'individual',
      companyName: user.companyName ?? '',
      taxNumber: user.taxNumber ?? '',
      taxOffice: user.taxOffice ?? '',
      companyCountryCode: user.companyCountryCode ?? 'TR',
      companyCityId: user.companyCityId ?? '',
      companyDistrictId: user.companyDistrictId ?? '',
    },
  });

  useEffect(() => {
    form.reset({
      firstName: user.firstName,
      lastName: user.lastName,
      phone: user.phone ?? '',
      accountType: user.accountType ?? 'individual',
      companyName: user.companyName ?? '',
      taxNumber: user.taxNumber ?? '',
      taxOffice: user.taxOffice ?? '',
      companyCountryCode: user.companyCountryCode ?? 'TR',
      companyCityId: user.companyCityId ?? '',
      companyDistrictId: user.companyDistrictId ?? '',
    });
  }, [user, form]);

  const name = `${user.firstName} ${user.lastName}`;
  const label = initials(name);
  const locationLabel = formatFarmLocation(cityTaxonomy, user.companyCityId, user.companyDistrictId);
  const isCorporate = user.accountType === 'corporate';

  function handleSubmit(values: SettingsInput) {
    // corporate değilse firma alanlarını temizle
    if (!isCorporate) {
      onSubmit({
        firstName: values.firstName,
        lastName: values.lastName,
        phone: values.phone,
      });
    } else {
      onSubmit(values);
    }
  }

  const saveFooter = (
    <div className="flex justify-end border-t border-border/60 bg-muted/20 px-6 py-4">
      <Button type="submit" loading={loading}>
        {t('settings.save')}
      </Button>
    </div>
  );

  return (
    <div className="p-6 lg:p-8">
      <PageHeader title={t('settings.title')} description={t('settings.subtitle')} />

      <div className="flex flex-col gap-6 lg:flex-row">
        {/* Sol: Profil Kartı */}
        <aside className="w-full shrink-0 lg:w-80">
          <Card className="gap-0 overflow-hidden bg-gradient-to-t from-primary/1 to-card py-0">
            <div className="flex flex-col items-center gap-3 border-b border-border/60 px-5 py-7">
              <Avatar className="size-16 rounded-full ring-1 ring-border/60">
                <AvatarFallback className="rounded-full text-lg font-semibold">{label}</AvatarFallback>
              </Avatar>
              <div className="text-center">
                <p className="font-semibold leading-tight">{name}</p>
                <p className="mt-0.5 text-sm text-muted-foreground">{user.email}</p>
                <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary">
                  {isCorporate ? (
                    <>
                      <Building2 className="size-3.5" />
                      {t('register.corporate')}
                    </>
                  ) : (
                    <>
                      <User className="size-3.5" />
                      {t('register.individual')}
                    </>
                  )}
                </span>
              </div>
            </div>

            {isCorporate && (
              <div className="divide-y divide-border/60 px-5 py-2">
                <InfoRow label={tf('onboarding.companyName')} value={user.companyName} />
                <InfoRow label={tf('onboarding.taxNumber')} value={user.taxNumber} />
                <InfoRow label={tf('onboarding.taxOffice')} value={user.taxOffice} />
                <InfoRow
                  label={tf('city')}
                  value={locationLabel === '-' ? undefined : locationLabel}
                />
              </div>
            )}
          </Card>
        </aside>

        {/* Sağ: Form Alanları */}
        <main className="min-w-0 flex-1">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleSubmit)}>
              <Tabs defaultValue="general" className="gap-4">
                <TabsList>
                  <TabsTrigger value="general">
                    <User className="size-4" />
                    {t('settings.generalSection')}
                  </TabsTrigger>
                  {isCorporate && (
                    <>
                      <TabsTrigger value="tax">
                        <Receipt className="size-4" />
                        {t('settings.companySection')}
                      </TabsTrigger>
                      <TabsTrigger value="location">
                        <MapPin className="size-4" />
                        {t('settings.locationSection')}
                      </TabsTrigger>
                    </>
                  )}
                </TabsList>

                {/* Genel Bilgiler */}
                <TabsContent value="general">
                  <Card className="gap-0 py-0">
                    <CardHeader className="border-b border-border/60 px-6 py-5">
                      <CardTitle className="text-base">{t('settings.generalSection')}</CardTitle>
                    </CardHeader>
                    <CardContent className="px-6 py-6">
                      <div className="grid gap-x-6 gap-y-5 sm:grid-cols-2">
                        <FormField
                          control={form.control}
                          name="firstName"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>{t('register.firstName')}</FormLabel>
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
                              <FormLabel>{t('register.lastName')}</FormLabel>
                              <FormControl>
                                <Input {...field} />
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
                              <FormLabel>{t('register.phone')}</FormLabel>
                              <FormControl>
                                <Input {...field} placeholder="5XX XXX XX XX" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormItem>
                          <FormLabel>{t('login.email')}</FormLabel>
                          <Input value={user.email} readOnly className="bg-muted text-muted-foreground cursor-not-allowed" />
                        </FormItem>
                      </div>
                    </CardContent>
                    {saveFooter}
                  </Card>
                </TabsContent>

                {isCorporate && (
                  <>
                    {/* Firma Vergi Bilgileri */}
                    <TabsContent value="tax">
                      <Card className="gap-0 py-0">
                        <CardHeader className="border-b border-border/60 px-6 py-5">
                          <CardTitle className="text-base">{t('settings.companySection')}</CardTitle>
                        </CardHeader>
                        <CardContent className="px-6 py-6">
                          <div className="grid gap-x-6 gap-y-5 sm:grid-cols-2">
                            <FormField
                              control={form.control}
                              name="companyName"
                              render={({ field }) => (
                                <FormItem className="sm:col-span-2">
                                  <FormLabel>{tf('onboarding.companyName')}</FormLabel>
                                  <FormControl>
                                    <Input {...field} />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            <FormField
                              control={form.control}
                              name="taxNumber"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>{tf('onboarding.taxNumber')}</FormLabel>
                                  <FormControl>
                                    <Input {...field} />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            <FormField
                              control={form.control}
                              name="taxOffice"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>{tf('onboarding.taxOffice')}</FormLabel>
                                  <FormControl>
                                    <Input {...field} />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          </div>
                        </CardContent>
                        {saveFooter}
                      </Card>
                    </TabsContent>

                    {/* Firma Konumu */}
                    <TabsContent value="location">
                      <Card className="gap-0 py-0">
                        <CardHeader className="border-b border-border/60 px-6 py-5">
                          <CardTitle className="text-base">{t('settings.locationSection')}</CardTitle>
                        </CardHeader>
                        <CardContent className="px-6 py-6">
                          <FarmLocationFields
                            control={form.control}
                            watch={form.watch}
                            setValue={form.setValue}
                            countryFieldName="companyCountryCode"
                            cityFieldName="companyCityId"
                            districtFieldName="companyDistrictId"
                            className="space-y-5"
                            gridClassName="gap-x-6 gap-y-5"
                          />
                        </CardContent>
                        {saveFooter}
                      </Card>
                    </TabsContent>
                  </>
                )}
              </Tabs>
            </form>
          </Form>
          {children}
        </main>
      </div>
    </div>
  );
}
