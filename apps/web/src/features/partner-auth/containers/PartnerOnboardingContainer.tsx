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
  cn,
} from '@repo/ui';
import { FarmLocationFields } from '@/features/cities/components/FarmLocationFields';
import { useUpdatePartnerSettings } from '@/features/partner-settings/hooks/usePartnerSettings';
import { partnerOnboardingSchema, type PartnerOnboardingInput } from '../schemas/partnerOnboardingSchema';
import { PARTNER_ROUTES } from '@/routes/paths';

const TRANSITION_MESSAGES = [
  'partner:onboarding.saving',
  'partner:onboarding.preparingDevices',
  'partner:onboarding.ready',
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
    <div className="flex min-h-screen items-center justify-center bg-muted p-4 dark:bg-background">
      <div className="flex flex-col items-center gap-6">
        <LoaderCircle className="h-10 w-10 animate-spin text-primary" />
        <p
          className={cn(
            "text-lg font-medium text-foreground transition-opacity duration-300",
            fade ? "opacity-100" : "opacity-0",
          )}
        >
          {t(TRANSITION_MESSAGES[index])}
        </p>
      </div>
    </div>
  );
}

export function PartnerOnboardingContainer() {
  const { t } = useTranslation('partner');
  const navigate = useNavigate();
  const { mutate, isPending } = useUpdatePartnerSettings({ silentSuccess: true });
  const [showTransition, setShowTransition] = useState(false);

  const form = useForm<PartnerOnboardingInput>({
    resolver: zodResolver(partnerOnboardingSchema),
    defaultValues: {
      taxNumber: '',
      taxOffice: '',
      countryCode: 'TR',
      cityId: '',
      districtId: '',
    },
  });

  const goToDevices = useCallback(() => {
    navigate(PARTNER_ROUTES.devices, { replace: true });
  }, [navigate]);

  useEffect(() => {
    if (!showTransition) return;
    const totalDuration = TRANSITION_MESSAGES.length * MESSAGE_INTERVAL + 400;
    const timer = setTimeout(goToDevices, totalDuration);
    return () => clearTimeout(timer);
  }, [showTransition, goToDevices]);

  function handleSubmit(values: PartnerOnboardingInput) {
    mutate(values, {
      onSuccess: () => setShowTransition(true),
    });
  }

  if (showTransition) return <TransitionScreen />;

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted p-4 dark:bg-background">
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
              <FarmLocationFields
                control={form.control}
                watch={form.watch}
                setValue={form.setValue}
                isPartner={true}
                className="space-y-4"
                gridClassName="gap-4"
              />
              <Button type="submit" className="w-full" loading={isPending}>
                {t('onboarding.submit')}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
