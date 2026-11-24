import i18n from '@/core/i18n';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useUpdateProfile } from '@/features/auth/hooks/useAuthMutations';
import type { AuthUser } from '@/features/auth/types/authTypes';
import { FarmLocationFields } from '@/features/cities/components/FarmLocationFields';
import { ROUTES } from '@/routes/paths';
import { useFarmStore } from '@/store/farmStore';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  Input,
  cn,
} from '@repo/ui';
import { Building2, Check, ChevronLeft, LoaderCircle, Warehouse } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { useCreateFarm } from '../hooks/useFarms';
import { farmSchema, type FarmFormValues } from '../schemas/farmSchema';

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
    <div className="flex min-h-screen items-center justify-center bg-muted p-4 dark:bg-background">
      <div className="flex flex-col items-center gap-6">
        <LoaderCircle className="h-10 w-10 animate-spin text-primary" />
        <p
          className={cn(
            "text-lg font-medium text-foreground transition-opacity duration-300",
            fade ? "opacity-100" : "opacity-0",
          )}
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
    <div className="mb-8 rounded-xl border border-border/60 bg-card px-5 py-4 shadow-sm">
      <div className="flex items-center">
        {Array.from({ length: total }, (_, i) => {
          const isDone = i < current;
          const isActive = i === current;
          return (
            <div key={i} className={cn('flex items-center', i < total - 1 && 'flex-1')}>
              <div className="flex items-center gap-3">
                <div
                  className={cn(
                    'flex size-9 shrink-0 items-center justify-center rounded-full text-sm font-semibold transition-all',
                    isDone && 'bg-primary text-primary-foreground',
                    isActive && 'bg-primary text-primary-foreground ring-4 ring-primary/15',
                    !isDone && !isActive && 'bg-muted text-muted-foreground',
                  )}
                >
                  {isDone ? <Check className="size-4.5" /> : i + 1}
                </div>
                <div className="hidden sm:block">
                  <p
                    className={cn(
                      'text-sm font-semibold leading-tight',
                      isDone || isActive ? 'text-foreground' : 'text-muted-foreground',
                    )}
                  >
                    {labels[i]}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {isDone
                      ? t('onboarding.stepDone')
                      : isActive
                        ? t('onboarding.stepActive')
                        : t('onboarding.stepPending')}
                  </p>
                </div>
              </div>
              {i < total - 1 && (
                <div
                  className={cn(
                    'mx-4 h-0.5 flex-1 rounded-full transition-colors',
                    isDone ? 'bg-primary' : 'bg-border',
                  )}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ---------- Step 1: Şirket Bilgileri ----------

function CorporateInfoStep({
  user,
  onComplete,
}: {
  user: AuthUser;
  onComplete: () => void;
}) {
  const { t } = useTranslation('farms');
  const updateProfile = useUpdateProfile({ silentSuccess: true });

  const form = useForm<CorporateInfoValues>({
    resolver: zodResolver(corporateInfoSchema),
    defaultValues: {
      companyName: user.companyName ?? '',
      taxNumber: user.taxNumber ?? '',
      taxOffice: user.taxOffice ?? '',
      companyCountryCode: user.companyCountryCode ?? 'TR',
      companyCityId: user.companyCityId ?? '',
      companyDistrictId: user.companyDistrictId ?? '',
    },
  });

  // Kullanıcı "Geri" ile bu adıma dönerse daha önce girdiği/kaydedilmiş bilgiler yeniden gösterilir.
  useEffect(() => {
    form.reset({
      companyName: user.companyName ?? '',
      taxNumber: user.taxNumber ?? '',
      taxOffice: user.taxOffice ?? '',
      companyCountryCode: user.companyCountryCode ?? 'TR',
      companyCityId: user.companyCityId ?? '',
      companyDistrictId: user.companyDistrictId ?? '',
    });
  }, [user, form]);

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
              className="space-y-4"
              gridClassName="gap-4"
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

function FarmStep({
  onBack,
  onTransitionStart,
}: {
  onBack?: () => void;
  onTransitionStart?: () => void;
}) {
  const { t } = useTranslation('farms');
  const createFarm = useCreateFarm({ silentSuccess: true });
  const setActiveFarm = useFarmStore((s) => s.setActiveFarm);

  const form = useForm<FarmFormValues>({
    resolver: zodResolver(farmSchema),
    defaultValues: EMPTY_FARM,
  });

  function handleSubmit(values: FarmFormValues) {
    const payload: FarmFormValues = {
      ...values,
      districtId: values.districtId || undefined,
    };

    createFarm.mutate(payload, {
      onSuccess: (farm) => {
        setActiveFarm(farm._id);
        onTransitionStart?.();
      },
    });
  }

  return (
    <Card className={cn('relative w-full', !onBack && 'max-w-md')}>
      {onBack && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="absolute left-3 top-3"
          onClick={onBack}
        >
          <ChevronLeft className="mr-1 size-4" />
          {t('onboarding.backStep')}
        </Button>
      )}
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
            className="space-y-6"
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
            <Button type="submit" className="w-full" loading={createFarm.isPending}>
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
  const navigate = useNavigate();
  const { user } = useAuth();
  const isCorporate = user?.accountType === 'corporate';
  const hasCorporateInfo = !!(user?.taxNumber && user?.companyName);
  const [inTransition, setInTransition] = useState(false);

  // Kurumsal ama şirket bilgileri zaten doldurulmuşsa step 2'den başla
  const [step, setStep] = useState(() => {
    if (isCorporate && !hasCorporateInfo) return 0;
    return isCorporate ? 1 : 0;
  });

  const goToDashboard = useCallback(() => {
    navigate(ROUTES.home, { replace: true });
  }, [navigate]);

  useEffect(() => {
    if (!inTransition) return;
    const totalDuration = TRANSITION_MESSAGE_KEYS.length * MESSAGE_INTERVAL + 400;
    const timer = setTimeout(goToDashboard, totalDuration);
    return () => clearTimeout(timer);
  }, [inTransition, goToDashboard]);

  if (inTransition) {
    return <TransitionScreen />;
  }

  // Bireysel kullanıcı — tek adım (çiftlik)
  if (!isCorporate || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-muted p-4 dark:bg-background">
        <FarmStep onTransitionStart={() => setInTransition(true)} />
      </div>
    );
  }

  // Kurumsal kullanıcı — 2 adım
  return (
    <div className="flex min-h-screen items-center justify-center bg-muted p-4 dark:bg-background">
      <div className="w-full max-w-lg">
        <StepperBar current={step} total={2} />
        {step === 0 ? (
          <CorporateInfoStep user={user} onComplete={() => setStep(1)} />
        ) : (
          <FarmStep onBack={() => setStep(0)} onTransitionStart={() => setInTransition(true)} />
        )}
      </div>
    </div>
  );
}
