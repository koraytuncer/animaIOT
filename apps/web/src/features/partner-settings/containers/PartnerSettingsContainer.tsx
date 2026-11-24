import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { zodResolver } from '@hookform/resolvers/zod';
import { Building2, Copy, Info, MapPin, Receipt, Webhook } from 'lucide-react';
import { toast } from 'sonner';
import {
  Button,
  ChangePasswordCard,
  Card,
  CardContent,
  CardDescription,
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
  Separator,
  Skeleton,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@repo/ui';
import { FarmLocationFields } from '@/features/cities/components/FarmLocationFields';
import { useCities } from '@/features/cities/hooks/useCities';
import { formatFarmLocation } from '@/features/cities/types/cityTaxonomyTypes';
import { usePartnerProfile, useUpdatePartnerSettings } from '../hooks/usePartnerSettings';
import { usePartnerChangePassword } from '@/features/partner-auth/hooks/usePartnerAuthMutations';
import { partnerSettingsSchema, type PartnerSettingsInput } from '../schemas/partnerSettingsSchema';
import { isPartnerProfileIncomplete } from '../utils/partnerProfile';
import type { PartnerProfile } from '@/features/partner-auth/types/partnerTypes';

/* ------------------------------------------------------------------ */
/* Sol panel — partner kimlik kartı (salt okunur özet)                    */
/* ------------------------------------------------------------------ */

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

function PartnerInfoCard({
  partner,
  locationLabel,
}: {
  partner: PartnerProfile;
  locationLabel: string;
}) {
  const { t } = useTranslation('partner');

  return (
    <Card className="gap-0 overflow-hidden bg-gradient-to-t from-primary/1 to-card py-0">
      {/* Kimlik başlığı */}
      <div className="flex flex-col items-center gap-3 border-b border-border/60 px-5 py-7">
        <div className="flex size-16 items-center justify-center rounded-full bg-muted ring-1 ring-border/60">
          <Building2 className="size-7 text-muted-foreground" />
        </div>
        <div className="text-center">
          <p className="font-semibold leading-tight">{partner.name}</p>
          <p className="mt-0.5 text-sm text-muted-foreground">{partner.email}</p>
        </div>
      </div>

      {/* Özet bilgiler */}
      <div className="divide-y divide-border/60 px-5 py-2">
        <InfoRow label={t('settings.contactName')} value={partner.contactName} />
        <InfoRow label={t('settings.phone')} value={partner.phone} />
        <InfoRow label={t('settings.taxNumber')} value={partner.taxNumber} />
        <InfoRow label={t('settings.taxOffice')} value={partner.taxOffice} />
        <InfoRow
          label={t('settings.city')}
          value={locationLabel === '-' ? undefined : locationLabel}
        />
      </div>
    </Card>
  );
}

/* ------------------------------------------------------------------ */
/* Entegrasyon sekmesi — kopyalanabilir salt okunur alan                */
/* ------------------------------------------------------------------ */

function CopyField({ label, value }: { label: string; value: string }) {
  const { t } = useTranslation('partner');
  function copy() {
    void navigator.clipboard.writeText(value);
    toast.success(t('settings.copied'));
  }
  return (
    <div className="space-y-2">
      <p className="text-sm font-medium">{label}</p>
      <div className="flex items-center gap-2">
        <Input value={value} readOnly className="font-mono text-xs text-muted-foreground" />
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="shrink-0"
          onClick={copy}
          title={t('settings.copy')}
          aria-label={t('settings.copy')}
        >
          <Copy className="size-4" />
        </Button>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Ana container                                                         */
/* ------------------------------------------------------------------ */

function DetailSkeleton() {
  return (
    <div className="p-6 lg:p-8">
      <Skeleton className="mb-6 h-8 w-48" />
      <div className="flex flex-col gap-6 lg:flex-row">
        <Skeleton className="h-[420px] w-full lg:w-80" />
        <div className="flex-1 space-y-4">
          <Skeleton className="h-9 w-96" />
          <Skeleton className="h-[420px] w-full" />
        </div>
      </div>
    </div>
  );
}

export function PartnerSettingsContainer() {
  const { t } = useTranslation('partner');
  const { data: partner, isLoading } = usePartnerProfile();
  const { mutate, isPending } = useUpdatePartnerSettings();
  const changePassword = usePartnerChangePassword();
  const { data: cityTaxonomy } = useCities(partner?.countryCode ?? 'TR', true);

  const form = useForm<PartnerSettingsInput>({
    resolver: zodResolver(partnerSettingsSchema),
    defaultValues: {},
  });

  useEffect(() => {
    if (partner) {
      form.reset({
        name: partner.name ?? '',
        phone: partner.phone ?? '',
        taxNumber: partner.taxNumber ?? '',
        taxOffice: partner.taxOffice ?? '',
        billingAddress: partner.billingAddress ?? '',
        contactName: partner.contactName ?? '',
        countryCode: partner.countryCode ?? 'TR',
        cityId: partner.cityId ?? '',
        districtId: partner.districtId ?? '',
        webhookUrl: partner.webhookUrl ?? '',
      });
    }
  }, [partner, form]);

  if (isLoading || !partner) return <DetailSkeleton />;

  const locationLabel = formatFarmLocation(cityTaxonomy, partner.cityId, partner.districtId);
  const profileIncomplete = isPartnerProfileIncomplete(partner);
  const endpoint = `${window.location.origin}/api`;

  function handleSubmit(values: PartnerSettingsInput) {
    mutate(values);
  }

  /* Ortak kart alt bölümü — kaydet butonu */
  const saveFooter = (
    <div className="flex justify-end border-t border-border/60 bg-muted/20 px-6 py-4">
      <Button type="submit" loading={isPending}>
        {t('settings.save')}
      </Button>
    </div>
  );

  return (
    <div className="p-6 lg:p-8">
      <PageHeader title={t('settings.title')} description={t('settings.subtitle')} />

      {profileIncomplete && (
        <div className="mb-6 flex items-start gap-2.5 rounded-lg border border-warning/30 bg-warning/10 px-4 py-3">
          <Info className="mt-0.5 size-4 shrink-0 text-warning" />
          <p className="text-sm">{t('settings.incompleteHint')}</p>
        </div>
      )}

      <div className="flex flex-col gap-6 lg:flex-row">
        {/* Sol: partner kimlik kartı */}
        <aside className="w-full shrink-0 lg:w-80">
          <PartnerInfoCard partner={partner} locationLabel={locationLabel} />
        </aside>

        {/* Sağ: tab'lı düzenleme alanı */}
        <main className="min-w-0 flex-1">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleSubmit)}>
              <Tabs defaultValue="general" className="gap-4">
                {/* Tab bar — kartın dışında */}
                <TabsList>
                  <TabsTrigger value="general">
                    <Building2 />
                    {t('settings.profileSection')}
                  </TabsTrigger>
                  <TabsTrigger value="tax">
                    <Receipt />
                    {t('settings.taxSection')}
                  </TabsTrigger>
                  <TabsTrigger value="location">
                    <MapPin />
                    {t('settings.locationSection')}
                  </TabsTrigger>
                  <TabsTrigger value="integration">
                    <Webhook />
                    {t('settings.integrationSection')}
                  </TabsTrigger>
                </TabsList>

                {/* Partner Bilgileri */}
                <TabsContent value="general">
                  <Card className="gap-0 py-0">
                    <CardHeader className="border-b border-border/60 px-6 py-5">
                      <CardTitle className="text-base">{t('settings.profileSection')}</CardTitle>
                    </CardHeader>
                    <CardContent className="px-6 py-6">
                      <div className="grid gap-x-6 gap-y-5 sm:grid-cols-2">
                        <FormField
                          control={form.control}
                          name="name"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>{t('settings.name')}</FormLabel>
                              <FormControl>
                                <Input {...field} value={field.value ?? ''} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="contactName"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>{t('settings.contactName')}</FormLabel>
                              <FormControl>
                                <Input {...field} value={field.value ?? ''} />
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
                              <FormLabel>{t('settings.phone')}</FormLabel>
                              <FormControl>
                                <Input {...field} value={field.value ?? ''} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormItem>
                          <FormLabel>{t('auth.email')}</FormLabel>
                          <Input value={partner.email} readOnly className="text-muted-foreground" />
                        </FormItem>
                      </div>
                    </CardContent>
                    {saveFooter}
                  </Card>
                </TabsContent>

                {/* Vergi Bilgileri */}
                <TabsContent value="tax">
                  <Card className="gap-0 py-0">
                    <CardHeader className="border-b border-border/60 px-6 py-5">
                      <CardTitle className="text-base">{t('settings.taxSection')}</CardTitle>
                    </CardHeader>
                    <CardContent className="px-6 py-6">
                      <div className="grid gap-x-6 gap-y-5 sm:grid-cols-2">
                        <FormField
                          control={form.control}
                          name="taxNumber"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>{t('settings.taxNumber')}</FormLabel>
                              <FormControl>
                                <Input {...field} value={field.value ?? ''} />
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
                              <FormLabel>{t('settings.taxOffice')}</FormLabel>
                              <FormControl>
                                <Input {...field} value={field.value ?? ''} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="billingAddress"
                          render={({ field }) => (
                            <FormItem className="sm:col-span-2">
                              <FormLabel>{t('settings.billingAddress')}</FormLabel>
                              <FormControl>
                                <Input {...field} value={field.value ?? ''} />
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

                {/* Konum */}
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
                        isPartner={true}
                        className="space-y-5"
                        gridClassName="gap-x-6 gap-y-5"
                      />
                    </CardContent>
                    {saveFooter}
                  </Card>
                </TabsContent>

                {/* Entegrasyon */}
                <TabsContent value="integration">
                  <Card className="gap-0 py-0">
                    <CardHeader className="border-b border-border/60 px-6 py-5">
                      <CardTitle className="text-base">
                        {t('settings.integrationSection')}
                      </CardTitle>
                      <CardDescription>{t('settings.readonlyNote')}</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-5 px-6 py-6">
                      <FormField
                        control={form.control}
                        name="webhookUrl"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>{t('settings.webhookUrl')}</FormLabel>
                            <FormControl>
                              <Input
                                {...field}
                                value={field.value ?? ''}
                                placeholder="https://..."
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <Separator />

                      <CopyField label={t('settings.apiKey')} value={partner.apiKey} />
                      <CopyField label={t('settings.webhookSecret')} value={partner.webhookSecret} />
                      <CopyField label={t('settings.telemetryEndpoint')} value={endpoint} />
                    </CardContent>
                    {saveFooter}
                  </Card>
                </TabsContent>
              </Tabs>
            </form>
          </Form>
          <ChangePasswordCard
            className="mt-6"
            loading={changePassword.isPending}
            onSubmit={changePassword.mutateAsync}
          />
        </main>
      </div>
    </div>
  );
}
