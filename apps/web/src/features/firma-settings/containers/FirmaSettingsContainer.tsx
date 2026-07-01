import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { zodResolver } from '@hookform/resolvers/zod';
import { Building2, Copy, Info } from 'lucide-react';
import { toast } from 'sonner';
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
  Separator,
  Skeleton,
} from '@repo/ui';
import { FarmLocationFields } from '@/features/cities/components/FarmLocationFields';
import { useCities } from '@/features/cities/hooks/useCities';
import { formatFarmLocation } from '@/features/cities/types/cityTaxonomyTypes';
import { useFirmaProfile, useUpdateFirmaSettings } from '../hooks/useFirmaSettings';
import { firmaSettingsSchema, type FirmaSettingsInput } from '../schemas/firmaSettingsSchema';
import { isFirmaProfileIncomplete } from '../utils/firmaProfile';
import type { FirmaProfile } from '@/features/firma-auth/types/firmaTypes';

/* ------------------------------------------------------------------ */
/* Sol panel — firma kimlik kartı (salt okunur özet)                    */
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

function CopyRow({ label, value }: { label: string; value: string }) {
  const { t } = useTranslation('firma');
  function copy() {
    void navigator.clipboard.writeText(value);
    toast.success(t('settings.copied'));
  }
  return (
    <div className="flex items-center gap-2 py-2.5">
      <div className="min-w-0 flex-1">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="truncate font-mono text-xs">{value}</p>
      </div>
      <button
        type="button"
        onClick={copy}
        className="shrink-0 text-muted-foreground transition-colors hover:text-foreground"
        title={t('settings.copy')}
      >
        <Copy className="size-3.5" />
      </button>
    </div>
  );
}

function FirmaInfoCard({
  firma,
  locationLabel,
}: {
  firma: FirmaProfile;
  locationLabel: string;
}) {
  const { t } = useTranslation('firma');
  const endpoint = `${window.location.origin}/api`;

  return (
    <Card className="gap-0 overflow-hidden bg-gradient-to-t from-primary/1 to-card py-0">
      {/* Kimlik başlığı */}
      <div className="flex flex-col items-center gap-3 border-b border-border/60 px-5 py-7">
        <div className="flex size-16 items-center justify-center rounded-full bg-muted ring-1 ring-border/60">
          <Building2 className="size-7 text-muted-foreground" />
        </div>
        <div className="text-center">
          <p className="font-semibold leading-tight">{firma.name}</p>
          <p className="mt-0.5 text-sm text-muted-foreground">{firma.email}</p>
        </div>
      </div>

      {/* Özet bilgiler */}
      <div className="divide-y divide-border/60 px-5 py-2">
        <InfoRow label={t('settings.contactName')} value={firma.contactName} />
        <InfoRow label={t('settings.phone')} value={firma.phone} />
        <InfoRow label={t('settings.taxNumber')} value={firma.taxNumber} />
        <InfoRow
          label={t('settings.city')}
          value={locationLabel === '-' ? undefined : locationLabel}
        />
      </div>

      {/* Entegrasyon anahtarları (salt okunur) */}
      <div className="border-t border-border/60 bg-muted/20 px-5 py-3">
        <p className="mb-1 text-[11px] font-semibold uppercase tracking-widest text-muted-foreground/60">
          {t('settings.integrationSection')}
        </p>
        <div className="divide-y divide-border/50">
          <CopyRow label={t('settings.apiKey')} value={firma.apiKey} />
          <CopyRow label={t('settings.webhookSecret')} value={firma.webhookSecret} />
          <CopyRow label={t('settings.telemetryEndpoint')} value={endpoint} />
        </div>
      </div>
    </Card>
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
        <Skeleton className="h-[520px] flex-1" />
      </div>
    </div>
  );
}

export function FirmaSettingsContainer() {
  const { t } = useTranslation('firma');
  const { data: firma, isLoading } = useFirmaProfile();
  const { mutate, isPending } = useUpdateFirmaSettings();
  const { data: cityTaxonomy } = useCities(firma?.countryCode ?? 'TR', true);

  const form = useForm<FirmaSettingsInput>({
    resolver: zodResolver(firmaSettingsSchema),
    defaultValues: {},
  });

  useEffect(() => {
    if (firma) {
      form.reset({
        name: firma.name ?? '',
        phone: firma.phone ?? '',
        taxNumber: firma.taxNumber ?? '',
        taxOffice: firma.taxOffice ?? '',
        billingAddress: firma.billingAddress ?? '',
        contactName: firma.contactName ?? '',
        countryCode: firma.countryCode ?? 'TR',
        cityId: firma.cityId ?? '',
        districtId: firma.districtId ?? '',
        webhookUrl: firma.webhookUrl ?? '',
      });
    }
  }, [firma, form]);

  if (isLoading || !firma) return <DetailSkeleton />;

  const locationLabel = formatFarmLocation(cityTaxonomy, firma.cityId, firma.districtId);
  const profileIncomplete = isFirmaProfileIncomplete(firma);

  function handleSubmit(values: FirmaSettingsInput) {
    mutate(values);
  }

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
        {/* Sol: firma kimlik kartı */}
        <aside className="w-full shrink-0 lg:w-80">
          <FirmaInfoCard firma={firma} locationLabel={locationLabel} />
        </aside>

        {/* Sağ: düzenlenebilir alanlar */}
        <main className="flex-1">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleSubmit)}>
              <Card>
                <CardHeader>
                  <CardTitle>{t('settings.profileSection')}</CardTitle>
                </CardHeader>

                <CardContent className="space-y-8">
                  {/* Firma Bilgileri */}
                  <section className="space-y-4">
                    <div className="grid gap-4 sm:grid-cols-2">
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
                        <Input value={firma.email} readOnly className="text-muted-foreground" />
                      </FormItem>
                    </div>
                  </section>

                  <Separator />

                  {/* Vergi Bilgileri */}
                  <section className="space-y-4">
                    <h3 className="text-sm font-semibold">{t('settings.taxSection')}</h3>
                    <div className="grid gap-4 sm:grid-cols-2">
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
                  </section>

                  <Separator />

                  {/* Konum */}
                  <section className="space-y-4">
                    <h3 className="text-sm font-semibold">{t('settings.locationSection')}</h3>
                    <FarmLocationFields
                      control={form.control}
                      watch={form.watch}
                      setValue={form.setValue}
                      isFirma={true}
                    />
                  </section>

                  <Separator />

                  {/* Entegrasyon */}
                  <section className="space-y-4">
                    <h3 className="text-sm font-semibold">{t('settings.integrationSection')}</h3>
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
                  </section>
                </CardContent>

                <div className="flex justify-end border-t px-6 py-4">
                  <Button type="submit" loading={isPending}>
                    {t('settings.save')}
                  </Button>
                </div>
              </Card>
            </form>
          </Form>
        </main>
      </div>
    </div>
  );
}
