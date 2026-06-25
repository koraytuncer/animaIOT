import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Building2, LoaderCircle } from 'lucide-react';
import {
  Button,
  Input,
  Card,
  CardContent,
  CardHeader,
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@repo/ui';
import { useUpdateFirmaSettings } from '@/features/firma-settings/hooks/useFirmaSettings';
import { firmaSettingsSchema, type FirmaSettingsInput } from '@/features/firma-settings/schemas/firmaSettingsSchema';
import { FIRMA_ROUTES } from '@/routes/paths';

const TRANSITION_MESSAGES = [
  'firma:onboarding.saving',
  'firma:onboarding.preparingDevices',
  'firma:onboarding.ready',
] as const;

const MESSAGE_INTERVAL = 1400;

function TransitionScreen() {
  const { t } = useTranslation();
  const [index, setIndex] = useState(0);
  const [fade, setFade] = useState(true);

  useEffect(() => {
    if (index >= TRANSITION_MESSAGES.length - 1) return;
    const fadeOutTimer = setTimeout(() => setFade(false), MESSAGE_INTERVAL - 300);
    const nextTimer = setTimeout(() => {
      setIndex((i) => i + 1);
      setFade(true);
    }, MESSAGE_INTERVAL);
    return () => {
      clearTimeout(fadeOutTimer);
      clearTimeout(nextTimer);
    };
  }, [index]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-neutral-50 p-4 dark:bg-background">
      <div className="flex flex-col items-center gap-6">
        <LoaderCircle className="h-10 w-10 animate-spin text-primary" />
        <p
          className="text-lg font-medium text-foreground transition-opacity duration-300"
          style={{ opacity: fade ? 1 : 0 }}
        >
          {t(TRANSITION_MESSAGES[index])}
        </p>
      </div>
    </div>
  );
}

export function FirmaOnboardingContainer() {
  const { t } = useTranslation('firma');
  const navigate = useNavigate();
  const { mutate, isPending } = useUpdateFirmaSettings();
  const [showTransition, setShowTransition] = useState(false);

  const form = useForm<FirmaSettingsInput>({
    resolver: zodResolver(firmaSettingsSchema),
    defaultValues: {
      taxNumber: '',
      taxOffice: '',
      contactName: '',
      billingAddress: '',
      country: 'TR',
      city: '',
      webhookUrl: '',
    },
  });

  const goToDevices = useCallback(() => {
    navigate(FIRMA_ROUTES.devices, { replace: true });
  }, [navigate]);

  useEffect(() => {
    if (!showTransition) return;
    const totalDuration = TRANSITION_MESSAGES.length * MESSAGE_INTERVAL + 400;
    const timer = setTimeout(goToDevices, totalDuration);
    return () => clearTimeout(timer);
  }, [showTransition, goToDevices]);

  function handleSubmit(values: FirmaSettingsInput) {
    mutate(values, {
      onSuccess: () => setShowTransition(true),
    });
  }

  if (showTransition) return <TransitionScreen />;

  return (
    <div className="flex min-h-screen items-center justify-center bg-neutral-50 p-4 dark:bg-background">
      <Card className="w-full max-w-lg">
        <CardHeader className="space-y-4 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
            <Building2 className="h-7 w-7 text-primary" />
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl font-bold tracking-tight">
              {t('onboarding.title')}
            </h1>
            <p className="text-sm text-muted-foreground">
              {t('onboarding.description')}
            </p>
          </div>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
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
              </div>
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
                name="billingAddress"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('settings.billingAddress')}</FormLabel>
                    <FormControl>
                      <Input {...field} value={field.value ?? ''} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="city"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('settings.city')}</FormLabel>
                    <FormControl>
                      <Input {...field} value={field.value ?? ''} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full" disabled={isPending}>
                {isPending ? t('onboarding.saving') : t('onboarding.submit')}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
