import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Warehouse, Building2, LoaderCircle, ChevronLeft } from 'lucide-react';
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
import { useCreateFarm } from '../hooks/useFarms';
import { useUpdateProfile } from '@/features/auth/hooks/useAuthMutations';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useFarmStore } from '@/store/farmStore';
import { farmSchema, type FarmFormValues } from '../schemas/farmSchema';
import { ROUTES } from '@/routes/paths';
import i18n from '@/core/i18n';

const EMPTY_FARM: FarmFormValues = {
  name: '',
  countryCode: 'TR',
  cityId: '',
  districtId: '',
};

const TRANSITION_MESSAGE_KEYS = [
  'onboarding.creating',
  'onboarding.cleaning',
  'onboarding.ready',
] as const;

const MESSAGE_INTERVAL = 1400;

// ---------- Kurumsal Onboarding Step 1 Şeması ----------

const corporateInfoSchema = z.object({
  companyName: z
    .string()
    .min(1, { error: () => i18n.t('farms:validation.companyNameRequired') }),
  taxNumber: z
    .string()
    .min(1, { error: () => i18n.t('farms:validation.taxNumberRequired') }),
  taxOffice: z
    .string()
    .min(1, { error: () => i18n.t('farms:validation.taxOfficeRequired') }),
  companyCountryCode: z
    .string()
    .min(1, { error: () => i18n.t('farms:validation.countryRequired') }),
  companyCityId: z
    .string()
    .min(1, { error: () => i18n.t('farms:validation.cityRequired') }),
  companyDistrictId: z.string().optional(),
});

type CorporateInfoValues = z.infer<typeof corporateInfoSchema>;

// ---------- Geçiş Ekranı ----------

function TransitionScreen() {
  const { t } = useTranslation('farms');
  const [index, setIndex] = useState(0);
  const [fade, setFade] = useState(true);

  useEffect(() => {
    if (index >= TRANSITION_MESSAGE_KEYS.length - 1) return;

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
          {t(TRANSITION_MESSAGE_KEYS[index])}
        </p>
      </div>
    </div>
  );
}

// ---------- Stepper Bar ----------

function StepperBar({ current, total }: { current: number; total: number }) {
  const { t } = useTranslation('farms');
  const labels = [t('onboarding.stepCompany'), t('onboarding.stepFarm')];

  return (
    <div className="mb-6 flex items-center gap-2">
      {Array.from({ length: total }, (_, i) => (
        <div key={i} className="flex flex-1 items-center gap-2">
          <div
            className={cn(
              'flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold transition-colors',
              i < current
                ? 'bg-primary text-primary-foreground'
                : i === current
                  ? 'border-2 border-primary bg-primary/10 text-primary'
                  : 'border border-border bg-muted text-muted-foreground',
            )}
          >
            {i + 1}
          </div>
          <span
            className={cn(
              'hidden text-xs font-medium sm:inline',
              i <= current ? 'text-foreground' : 'text-muted-foreground',
            )}
          >
            {labels[i]}
          </span>
          {i < total - 1 && (
            <div
              className={cn(
                'mx-1 h-px flex-1',
                i < current ? 'bg-primary' : 'bg-border',
              )}
            />
          )}
        </div>
      ))}
    </div>
  );
}

// ---------- Step 1: Şirket Bilgileri ----------

function CorporateInfoStep({
  onComplete,
}: {
  onComplete: () => void;
}) {
  const { t } = useTranslation('farms');
  const updateProfile = useUpdateProfile();

  const form = useForm<CorporateInfoValues>({
    resolver: zodResolver(corporateInfoSchema),
    defaultValues: {
      companyName: '',
      taxNumber: '',
      taxOffice: '',
      companyCountryCode: 'TR',
      companyCityId: '',
      companyDistrictId: '',
    },
  });

  function handleSubmit(values: CorporateInfoValues) {
    updateProfile.mutate(values, {
      onSuccess: () => onComplete(),
    });
  }

  return (
    <Card className="w-full max-w-lg">
      <CardHeader className="space-y-4 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
          <Building2 className="h-7 w-7 text-primary" />
        </div>
        <div className="space-y-2">
          <h1 className="text-2xl font-bold tracking-tight">
            {t('onboarding.companyInfoTitle')}
          </h1>
          <p className="text-sm text-muted-foreground">
            {t('onboarding.companyInfoDescription')}
          </p>
        </div>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="companyName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('onboarding.companyName')}</FormLabel>
                  <FormControl>
                    <Input placeholder={t('onboarding.companyNamePlaceholder')} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="taxNumber"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('onboarding.taxNumber')}</FormLabel>
                    <FormControl>
                      <Input placeholder={t('onboarding.taxNumberPlaceholder')} {...field} />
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
                    <FormLabel>{t('onboarding.taxOffice')}</FormLabel>
                    <FormControl>
                      <Input placeholder={t('onboarding.taxOfficePlaceholder')} {...field} />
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
              countryFieldName="companyCountryCode"
              cityFieldName="companyCityId"
              districtFieldName="companyDistrictId"
            />
            <Button type="submit" className="w-full" loading={updateProfile.isPending}>
              {t('onboarding.nextStep')}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}

// ---------- Step 2: Çiftlik Oluştur ----------

function FarmStep({ onBack }: { onBack?: () => void }) {
  const { t } = useTranslation('farms');
  const navigate = useNavigate();
  const createFarm = useCreateFarm({ silentSuccess: true });
  const setActiveFarm = useFarmStore((s) => s.setActiveFarm);
  const [showTransition, setShowTransition] = useState(false);

  const form = useForm<FarmFormValues>({
    resolver: zodResolver(farmSchema),
    defaultValues: EMPTY_FARM,
  });

  const goToDashboard = useCallback(() => {
    navigate(ROUTES.home, { replace: true });
  }, [navigate]);

  useEffect(() => {
    if (!showTransition) return;
    const totalDuration = TRANSITION_MESSAGE_KEYS.length * MESSAGE_INTERVAL + 400;
    const timer = setTimeout(goToDashboard, totalDuration);
    return () => clearTimeout(timer);
  }, [showTransition, goToDashboard]);

  function handleSubmit(values: FarmFormValues) {
    const payload: FarmFormValues = {
      ...values,
      districtId: values.districtId || undefined,
    };

    createFarm.mutate(payload, {
      onSuccess: (farm) => {
        setActiveFarm(farm._id);
        setShowTransition(true);
      },
    });
  }

  if (showTransition) {
    return <TransitionScreen />;
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader className="space-y-4 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
          <Warehouse className="h-7 w-7 text-primary" />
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
          <form
            onSubmit={form.handleSubmit(handleSubmit)}
            className="space-y-4"
          >
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('name')}</FormLabel>
                  <FormControl>
                    <Input placeholder={t('namePlaceholder')} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FarmLocationFields
              control={form.control}
              watch={form.watch}
              setValue={form.setValue}
            />
            {onBack && (
              <Button
                type="button"
                variant="ghost"
                className="w-full"
                onClick={onBack}
              >
                <ChevronLeft className="mr-1 h-4 w-4" />
                {t('onboarding.backStep')}
              </Button>
            )}
            <Button
              type="submit"
              className="w-full"
              loading={createFarm.isPending}
            >
              {t('onboarding.submit')}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}

// ---------- Ana Onboarding Container ----------

export function OnboardingContainer() {
  const { user } = useAuth();
  const isCorporate = user?.accountType === 'corporate';
  const hasCorporateInfo = !!(user?.taxNumber && user?.companyName);

  // Kurumsal ama şirket bilgileri zaten doldurulmuşsa step 2'den başla
  const [step, setStep] = useState(() => {
    if (isCorporate && !hasCorporateInfo) return 0;
    return isCorporate ? 1 : 0;
  });

  // Bireysel kullanıcı — tek adım (çiftlik)
  if (!isCorporate) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-neutral-50 p-4 dark:bg-background">
        <FarmStep />
      </div>
    );
  }

  // Kurumsal kullanıcı — 2 adım
  return (
    <div className="flex min-h-screen items-center justify-center bg-neutral-50 p-4 dark:bg-background">
      <div className="w-full max-w-lg">
        <StepperBar current={step} total={2} />
        {step === 0 ? (
          <CorporateInfoStep onComplete={() => setStep(1)} />
        ) : (
          <FarmStep onBack={() => setStep(0)} />
        )}
      </div>
    </div>
  );
}
