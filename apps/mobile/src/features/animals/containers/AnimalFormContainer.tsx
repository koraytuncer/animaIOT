import { zodResolver } from '@hookform/resolvers/zod';
import { ANIMAL_STATUS_VALUES } from '@repo/types';
import { useRouter } from 'expo-router';
import { Button, DatePicker, Field, Input, Select } from 'panelui-native';
import { useEffect, useMemo } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { ScrollView, View } from 'react-native';
import { ErrorView, LoadingView } from '@/components/StateViews';
import { useFarms } from '@/features/farms/hooks/useFarms';
import i18n from '@/i18n';
import { useFarmStore } from '@/store/farmStore';
import { HeaderButton, ScreenHeader, useScreenScroll } from '@/ui';
import { AnimalTaxonomyFields } from '../components/AnimalTaxonomyFields';
import { EarTagInput } from '../components/EarTagInput';
import { useAnimalTaxonomy } from '../hooks/useAnimalTaxonomy';
import { useAnimalDetail, useCreateAnimal, useUpdateAnimal } from '../hooks/useAnimals';
import {
  animalCreateSchema,
  animalUpdateSchema,
  type AnimalCreateValues,
  type AnimalUpdateValues,
} from '../schemas/animalSchema';
import { toLocalISODate } from '../utils/format';

const EMPTY_VALUES: AnimalCreateValues = {
  earTag: '',
  name: '',
  gender: '',
  animalType: '',
  breed: '',
  birthDate: '',
  status: 'active',
};

/** 'YYYY-MM-DD' → yerel gün başlangıcı (new Date('YYYY-MM-DD') UTC sayar, bir gün kayabilir). */
function parseISODate(value?: string): Date | undefined {
  if (!value) return undefined;
  const [y, m, d] = value.slice(0, 10).split('-').map(Number);
  const local = new Date(y, (m ?? 1) - 1, d ?? 1);
  return Number.isNaN(local.getTime()) ? undefined : local;
}

/**
 * Hayvan ekle/düzenle — alttan açılan native form sayfası (başlıkta "İptal"). `animalId` verilirse düzenleme, verilmezse yeni kayıt.
 * PanelUI `Input` / `Select` / `DatePicker`, react-hook-form `Controller` ile bağlı.
 */
export function AnimalFormContainer({ animalId }: { animalId?: string }) {
  const { t } = useTranslation('animals');
  const router = useRouter();
  const scroll = useScreenScroll(16);
  const isEdit = Boolean(animalId);

  const { data: taxonomy } = useAnimalTaxonomy();
  const { data: farms } = useFarms();
  const activeFarmId = useFarmStore((s) => s.activeFarmId);
  const farmId = activeFarmId ?? farms?.[0]?._id;
  const {
    data: detail,
    isPending: detailPending,
    isError: detailError,
    refetch: refetchDetail,
    isRefetching: detailRefetching,
  } = useAnimalDetail(animalId);
  const animal = detail?.animal;

  const createAnimal = useCreateAnimal();
  const updateAnimal = useUpdateAnimal();
  const isSaving = createAnimal.isPending || updateAnimal.isPending;

  const schema = isEdit ? animalUpdateSchema : animalCreateSchema;

  const { control, handleSubmit, watch, setValue, reset } = useForm<AnimalCreateValues>({
    resolver: zodResolver(schema),
    defaultValues: EMPTY_VALUES,
  });

  useEffect(() => {
    if (animal) {
      reset({
        earTag: animal.earTag,
        name: animal.name ?? '',
        gender: animal.gender,
        animalType: animal.animalType,
        breed: animal.breed,
        birthDate: animal.birthDate?.slice(0, 10) ?? '',
        status: animal.status,
      });
    }
  }, [animal, reset]);

  function onSubmit(values: AnimalCreateValues) {
    // Boş tarih '' göndermek backend ISO 8601 doğrulamasını patlatır — undefined'a çevir.
    const cleaned = { ...values, birthDate: values.birthDate || undefined };
    if (isEdit) {
      // Düzenlemede kayıt yüklenemediyse ASLA yeni kayıt oluşturulmaz.
      if (!animal) return;
      updateAnimal.mutate({ id: animal._id, input: cleaned as AnimalUpdateValues }, { onSuccess: () => router.back() });
    } else if (farmId) {
      createAnimal.mutate({ ...cleaned, farmId }, { onSuccess: () => router.back() });
    }
  }

  // Doğum tarihi geleceğe seçilemez; yıl açılır listesi son 30 yılı sunar.
  const today = useMemo(() => new Date(), []);
  const earliest = useMemo(() => new Date(today.getFullYear() - 30, 0, 1), [today]);

  const header = (
    <ScreenHeader
      title={isEdit ? t('editTitle') : t('newTitle')}
      left={<HeaderButton label={t('common:actions.cancel')} onPress={() => router.back()} />}
    />
  );

  // Düzenleme: kayıt gelmeden form gösterilmez (boş form "yeni kayıt" gibi davranmasın).
  if (isEdit && !animal) {
    return (
      <>
        {header}
        {detailPending ? (
          <LoadingView />
        ) : detailError ? (
          <ErrorView onRetry={() => void refetchDetail()} retrying={detailRefetching} />
        ) : null}
      </>
    );
  }

  return (
    <>
      {header}
      <ScrollView {...scroll}>
        <Controller
          control={control}
          name="earTag"
          render={({ field: { onChange, onBlur, value }, fieldState: { error } }) => (
            <EarTagInput
              label={t('earTag')}
              value={value}
              onChange={onChange}
              onBlur={onBlur}
              errorMessage={error?.message}
              excludeId={animal?._id}
            />
          )}
        />

        <Controller
          control={control}
          name="name"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input
              label={t('name')}
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              placeholder={t('namePlaceholder')}
              avoidKeyboard
            />
          )}
        />

        {taxonomy ? (
          <AnimalTaxonomyFields taxonomy={taxonomy} control={control} watch={watch} setValue={setValue} />
        ) : null}

        <View className="flex-row gap-3">
          <Controller
            control={control}
            name="birthDate"
            render={({ field: { onChange, value } }) => (
              <Field className="flex-1">
                <Field.Label>{t('birthDate')}</Field.Label>
                <DatePicker
                  selected={parseISODate(value)}
                  onSelect={(date) => onChange(date ? toLocalISODate(date) : '')}
                  placeholder={t('birthDatePlaceholder')}
                  presentation="bottom-sheet"
                  captionLayout="dropdown"
                  maxDate={today}
                  startMonth={earliest}
                  endMonth={today}
                  weekStartsOn={1}
                  locale={i18n.language}
                />
              </Field>
            )}
          />
          <Controller
            control={control}
            name="status"
            render={({ field: { onChange, value } }) => (
              <Field className="flex-1">
                <Field.Label>{t('statusLabel')}</Field.Label>
                <Select
                  value={value || undefined}
                  onValueChange={onChange}
                  placeholder={t('statusPlaceholder')}
                  title={t('statusLabel')}
                  accessibilityLabel={t('statusLabel')}
                >
                  {ANIMAL_STATUS_VALUES.map((s) => (
                    <Select.Item key={s} value={s} label={t(`status.${s}`)} />
                  ))}
                </Select>
              </Field>
            )}
          />
        </View>

        <View className="pt-2">
          <Button fullWidth size="lg" onPress={() => handleSubmit(onSubmit)()} loading={isSaving}>
            {isEdit ? t('common:actions.update') : t('common:actions.save')}
          </Button>
        </View>
      </ScrollView>
    </>
  );
}
