import { COUNTRIES, getCountryByCode } from '@/core/constants/countries';
import { LANGUAGES } from '@/core/i18n/config';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Button,
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  Input,
  PasswordInput,
  Popover,
  PopoverContent,
  PopoverTrigger,
  SearchableSelect,
  cn,
} from '@repo/ui';
import { Building2, Check, CheckCircle2, ChevronsUpDown, User } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { registerSchema, type RegisterInput } from '../schemas/authSchema';

interface RegisterFormProps {
  loading?: boolean;
  onSubmit: (input: RegisterInput) => void;
}

const ACCOUNT_TYPES = [
  { value: 'individual' as const, icon: User, labelKey: 'register.individual', descKey: 'register.individualDesc' },
  { value: 'corporate' as const, icon: Building2, labelKey: 'register.corporate', descKey: 'register.corporateDesc' },
];

export function RegisterForm({ loading, onSubmit }: RegisterFormProps) {
  const { t } = useTranslation('auth');
  const form = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      password: '',
      country: 'TR',
      language: 'tr',
      accountType: 'individual',
    },
  });

  const [phoneCountry, setPhoneCountry] = useState('TR');
  const [phoneOpen, setPhoneOpen] = useState(false);
  const phoneCountryData = getCountryByCode(phoneCountry) ?? COUNTRIES[0];

  function handleSubmit(values: RegisterInput) {
    const code = phoneCountryData.phoneCode;
    const localNumber = values.phone?.replace(/\s+/g, '') ?? '';
    const phone = localNumber ? `${code}${localNumber}` : '';
    onSubmit({ ...values, phone });
  }

  const countryOptions = COUNTRIES.map((c) => ({
    code: c.code,
    label: t(`common:countries.${c.code}`),
  }));

  const languageOptions = LANGUAGES.map((lang) => ({
    code: lang.code,
    label: lang.label,
  }));

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
        {/* Üyelik Tipi Seçimi */}
        <FormField
          control={form.control}
          name="accountType"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t('register.accountType')}</FormLabel>
              <div className="grid grid-cols-2 gap-3">
                {ACCOUNT_TYPES.map((type) => {
                  const Icon = type.icon;
                  const isSelected = field.value === type.value;
                  return (
                    <button
                      key={type.value}
                      type="button"
                      onClick={() => field.onChange(type.value)}
                      className={cn(
                        'group relative flex flex-col items-start gap-2 rounded-md border-2 border-border p-3 text-left transition-all cursor-pointer ',
                        isSelected
                          ? 'bg-primary/5'
                          : 'bg-card',
                      )}
                    >
                      <CheckCircle2
                        className={cn(
                          'absolute right-3 top-3 size-5 transition-all',
                          isSelected
                            ? 'scale-100 text-primary opacity-100'
                            : 'scale-75 text-muted-foreground/30 opacity-0 group-hover:opacity-100',
                        )}
                      />
                      <div
                        className={cn(
                          'flex size-10 items-center justify-center rounded-lg transition-colors',
                          isSelected
                            ? 'bg-primary text-primary-foreground'
                            : 'bg-muted text-muted-foreground',
                        )}
                      >
                        <Icon className="size-5" />
                      </div>
                      <div className="space-y-0.5">
                        <p className={cn('text-sm font-semibold', isSelected ? 'text-primary' : 'text-foreground')}>
                          {t(type.labelKey)}
                        </p>
                        <p className="text-xs leading-normal text-muted-foreground">
                          {t(type.descKey)}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="grid grid-cols-2 gap-2">
          <FormField
            control={form.control}
            name="firstName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t('register.firstName')}</FormLabel>
                <FormControl>
                  <Input placeholder={t('register.firstNamePlaceholder')} {...field} />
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
                  <Input placeholder={t('register.lastNamePlaceholder')} {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t('register.email')}</FormLabel>
              <FormControl>
                <Input type="email" placeholder={t('register.emailPlaceholder')} {...field} />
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
              <div className="flex">
                <Popover open={phoneOpen} onOpenChange={setPhoneOpen} modal={false}>
                  <PopoverTrigger asChild>
                    <Button
                      type="button"
                      variant="outline"
                      role="combobox"
                      aria-expanded={phoneOpen}
                      className="h-10 w-[100px] shrink-0 justify-between rounded-r-none border-r-0 px-2.5 font-normal"
                    >
                      <span className="flex items-center gap-1.5">
                        <img
                          src={phoneCountryData.flag}
                          alt=""
                          className="h-3.5 w-5 rounded-sm object-cover"
                        />
                        <span className="text-sm">
                          {phoneCountryData.phoneCode}
                        </span>
                      </span>
                      <ChevronsUpDown className="size-4 shrink-0 opacity-50" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent
                    portalled={false}
                    className="w-[240px] p-1"
                    align="start"
                  >
                    {COUNTRIES.map((c) => (
                      <button
                        key={c.code}
                        type="button"
                        onClick={() => {
                          setPhoneCountry(c.code);
                          setPhoneOpen(false);
                        }}
                        className="flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-sm hover:bg-accent hover:text-accent-foreground"
                      >
                        <Check
                          className={cn(
                            'size-4 shrink-0',
                            phoneCountry === c.code ? 'opacity-100' : 'opacity-0',
                          )}
                        />
                        <img
                          src={c.flag}
                          alt=""
                          className="h-3.5 w-5 rounded-sm object-cover"
                        />
                        <span>{c.phoneCode}</span>
                        <span className="truncate text-muted-foreground">
                          {t(`common:countries.${c.code}`)}
                        </span>
                      </button>
                    ))}
                  </PopoverContent>
                </Popover>
                <FormControl>
                  <Input
                    {...field}
                    inputMode="numeric"
                    autoComplete="tel"
                    placeholder={t('register.phonePlaceholder')}
                    className="rounded-l-none"
                    onChange={(e) =>
                      field.onChange(e.target.value.replace(/\D/g, ''))
                    }
                  />
                </FormControl>
              </div>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t('register.password')}</FormLabel>
              <FormControl>
                <PasswordInput placeholder={t('register.passwordPlaceholder')} {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="grid grid-cols-2 gap-2">
          <FormField
            control={form.control}
            name="country"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t('common:country')}</FormLabel>
                <FormControl>
                  <SearchableSelect
                    value={field.value}
                    onValueChange={field.onChange}
                    options={countryOptions}
                    placeholder={t('common:countryPlaceholder')}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="language"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t('common:language.label')}</FormLabel>
                <FormControl>
                  <SearchableSelect
                    value={field.value}
                    onValueChange={field.onChange}
                    options={languageOptions}
                    placeholder={t('common:language.label')}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <Button type="submit" className="w-full" loading={loading}>
          {t('register.submit')}
        </Button>
      </form>
    </Form>
  );
}
