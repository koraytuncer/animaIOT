import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Beef, Warehouse, LoaderCircle } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { FarmLocationFields } from '@/features/cities/components/FarmLocationFields';
import { useCities } from '@/features/cities/hooks/useCities';
import { useCreateFarm } from '../hooks/useFarms';
import { useFarmStore } from '@/store/farmStore';
import { farmSchema, type FarmFormValues } from '../schemas/farmSchema';
import { ROUTES } from '@/routes/paths';

const EMPTY_VALUES: FarmFormValues = {
  name: '',
  cityCode: '',
  districtCode: '',
};

const TRANSITION_MESSAGES = [
  'Çiftliğiniz oluşturuluyor…',
  'Otlar temizleniyor…',
  'Çevre düzenleniyor…',
  'Her şey hazır!',
];

const MESSAGE_INTERVAL = 1400;

function TransitionScreen() {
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
          {TRANSITION_MESSAGES[index]}
        </p>
      </div>
    </div>
  );
}

export function OnboardingContainer() {
  const navigate = useNavigate();
  const { data: cityTaxonomy, isLoading: citiesLoading } = useCities();
  const createFarm = useCreateFarm();
  const setActiveFarm = useFarmStore((s) => s.setActiveFarm);
  const [showTransition, setShowTransition] = useState(false);

  const form = useForm<FarmFormValues>({
    resolver: zodResolver(farmSchema),
    defaultValues: EMPTY_VALUES,
  });

  const goToDashboard = useCallback(() => {
    toast.success('Çiftlik oluşturuldu!');
    navigate(ROUTES.home, { replace: true });
  }, [navigate]);

  useEffect(() => {
    if (!showTransition) return;
    const totalDuration = TRANSITION_MESSAGES.length * MESSAGE_INTERVAL + 400;
    const timer = setTimeout(goToDashboard, totalDuration);
    return () => clearTimeout(timer);
  }, [showTransition, goToDashboard]);

  function handleSubmit(values: FarmFormValues) {
    const payload: FarmFormValues = {
      ...values,
      districtCode: values.districtCode || undefined,
    };

    createFarm.mutate(payload, {
      onSuccess: (farm) => {
        setActiveFarm(farm._id);
        setShowTransition(true);
      },
    });
  }

  const formDisabled =
    createFarm.isPending || citiesLoading || !cityTaxonomy;

  if (showTransition) {
    return <TransitionScreen />;
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-neutral-50 p-4 dark:bg-background">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-4 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
            <Warehouse className="h-7 w-7 text-primary" />
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-center gap-2">
              <Beef className="h-5 w-5" />
              <span className="text-lg font-semibold">AnimalOT</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight">
              İlk Çiftliğinizi Oluşturun
            </h1>
            <p className="text-sm text-muted-foreground">
              Hayvanlarınızı ve cihazlarınızı yönetmeye başlamak için bir çiftlik
              eklemeniz gerekiyor. Çiftlik bilgilerinizi girerek hemen başlayın.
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
                    <FormLabel>Çiftlik Adı</FormLabel>
                    <FormControl>
                      <Input placeholder="Çiftlik adını girin" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              {cityTaxonomy ? (
                <FarmLocationFields
                  taxonomy={cityTaxonomy}
                  control={form.control}
                  watch={form.watch}
                  setValue={form.setValue}
                />
              ) : (
                <p className="text-sm text-muted-foreground">
                  {citiesLoading
                    ? 'İl listesi yükleniyor…'
                    : 'İl listesi yüklenemedi'}
                </p>
              )}
              <Button
                type="submit"
                className="w-full"
                disabled={formDisabled}
              >
                {createFarm.isPending
                  ? 'Oluşturuluyor…'
                  : 'Çiftliği Oluştur ve Başla'}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
