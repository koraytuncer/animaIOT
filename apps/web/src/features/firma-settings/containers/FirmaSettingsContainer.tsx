import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { zodResolver } from '@hookform/resolvers/zod';
import { Building2, Copy, Info, Mail, Phone } from 'lucide-react';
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
  PageHeader,
  Skeleton,
} from '@repo/ui';
import { FarmLocationFields } from '@/features/cities/components/FarmLocationFields';
import { useCities } from '@/features/cities/hooks/useCities';
import { formatFarmLocation } from '@/features/cities/types/cityTaxonomyTypes';
import { useFirmaProfile, useUpdateFirmaSettings } from '../hooks/useFirmaSettings';
import { firmaSettingsSchema, type FirmaSettingsInput } from '../schemas/firmaSettingsSchema';
import { isFirmaProfileIncomplete } from '../utils/firmaProfile';

const PROFILE_FIELDS: Array<keyof FirmaSettingsInput> = [
  'name',
  'phone',
  'taxNumber',
  'taxOffice',
  'contactName',
  'website',
  'billingAddress',
  'webhookUrl',
];

function ReadonlyField({ label, value }: { label: string; value: string }) {
  const { t } = useTranslation('firma');
  function copy() {
    void navigator.clipboard.writeText(value);
    toast.success(t('settings.copied'));
  }
  return (
    <div className="space-y-1.5">
      <span className="text-sm font-medium">{label}</span>
      <div className="flex items-center gap-2">
        <Input value={value} readOnly className="font-mono text-xs" />
        <Button type="button" variant="outline" size="icon" onClick={copy}>
          <Copy className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}

function SummaryRow({ label, value }: { label: string; value?: string }) {
  if (!value?.trim()) return null;
  return (
    <div className="flex items-start justify-between gap-4 py-2.5 text-sm">
      <span className="shrink-0 text-muted-foreground">{label}</span>
      <span className="text-right font-medium">{value}</span>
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
        website: firma.website ?? '',
        logoUrl: firma.logoUrl ?? '',
        webhookUrl: firma.webhookUrl ?? '',
      });
    }
  }, [firma, form]);

  if (isLoading || !firma) {
    return (
      <div className="space-y-6 p-6 lg:p-8">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  const endpoint = `${window.location.origin}/api`;
  const profileIncomplete = isFirmaProfileIncomplete(firma);
  const locationLabel = formatFarmLocation(cityTaxonomy, firma.cityId, firma.districtId);

  return (
    <div className="p-6 lg:p-8">
      <PageHeader title={t('settings.title')} description={t('settings.subtitle')} />

      {profileIncomplete && (
        <div className="mb-6 flex items-start gap-3 rounded-lg border border-border/60 bg-muted/40 p-4">
          <Info className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">{t('settings.incompleteHint')}</p>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-1">
          <Card className="gap-0 overflow-hidden bg-gradient-to-t from-primary/5 to-card">
            <div className="flex flex-col items-center gap-3 border-b border-border/60 p-6">
              <div className="flex size-16 items-center justify-center rounded-full bg-muted">
                <Building2 className="size-8 text-muted-foreground" />
              </div>
              <div className="text-center">
                <p className="font-semibold">{firma.name}</p>
                <p className="text-sm text-muted-foreground">{firma.email}</p>
              </div>
            </div>
            <div className="divide-y divide-border/60 px-5 pb-2">
              <SummaryRow label={t('settings.phone')} value={firma.phone} />
              <SummaryRow label={t('settings.contactName')} value={firma.contactName} />
              <SummaryRow label={t('settings.taxNumber')} value={firma.taxNumber} />
              <SummaryRow label={t('settings.city')} value={locationLabel === '-' ? undefined : locationLabel} />
            </div>
          </Card>

          <Card className="h-fit">
            <CardHeader>
              <CardTitle className="text-base">{t('settings.integrationSection')}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <ReadonlyField label={t('settings.apiKey')} value={firma.apiKey} />
              <ReadonlyField label={t('settings.webhookSecret')} value={firma.webhookSecret} />
              <ReadonlyField label={t('settings.telemetryEndpoint')} value={endpoint} />
              <p className="text-xs text-muted-foreground">{t('settings.readonlyNote')}</p>
            </CardContent>
          </Card>
        </div>

        <Card className="lg:col-span-2">
          <CardHeader className="border-b border-border/60">
            <CardTitle className="text-base">{t('settings.profileSection')}</CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <Form {...form}>
              <form
                onSubmit={form.handleSubmit((v) => mutate(v))}
                className="grid gap-4 sm:grid-cols-2"
              >
                {PROFILE_FIELDS.map((name) => (
                  <FormField
                    key={name}
                    control={form.control}
                    name={name}
                    render={({ field }) => (
                      <FormItem className={name === 'billingAddress' ? 'sm:col-span-2' : undefined}>
                        <FormLabel>{t(`settings.${name}`)}</FormLabel>
                        <FormControl>
                          {name === 'phone' ? (
                            <div className="relative">
                              <Phone className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                              <Input {...field} value={field.value ?? ''} className="pl-9" />
                            </div>
                          ) : name === 'name' ? (
                            <div className="relative">
                              <Building2 className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                              <Input {...field} value={field.value ?? ''} className="pl-9" />
                            </div>
                          ) : (
                            <Input {...field} value={field.value ?? ''} />
                          )}
                        </FormControl>
                      </FormItem>
                    )}
                  />
                ))}

                <div className="sm:col-span-2">
                  <FarmLocationFields
                    control={form.control}
                    watch={form.watch}
                    setValue={form.setValue}
                    isFirma={true}
                  />
                </div>

                <FormItem className="sm:col-span-2">
                  <FormLabel>{t('auth.email')}</FormLabel>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                    <Input value={firma.email} readOnly className="pl-9" />
                  </div>
                </FormItem>

                <div className="sm:col-span-2">
                  <Button type="submit" loading={isPending}>
                    {t('settings.save')}
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
