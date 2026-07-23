import { Building2, Globe, LogOut, Mail, Phone, User } from 'lucide-react-native';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, ScrollView, View } from 'react-native';
import { Button, Card, Icon, Separator, Text } from '@/components/ui';
import { Screen } from '@/components/common/Screen';
import { ScreenHeader } from '@/components/common/ScreenHeader';
import { LanguagePickerSheet } from '@/components/widgets';
import { TAB_BAR_CONTENT_INSET } from '@/lib/styles';
import { useLanguage } from '@/i18n/useLanguage';
import { ProfileRow } from '../components/ProfileRow';
import { useAuth } from '../hooks/useAuth';

/** Bölüm başlığı + p-0 kart — satırlar kendi padding'ini taşır, ayraçlar tam genişliktir. */
function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View className="gap-2">
      <Text className="px-1 text-base font-semibold text-foreground">{title}</Text>
      <Card className="gap-0 p-0">{children}</Card>
    </View>
  );
}

export function SettingsContainer() {
  const { t } = useTranslation(['auth', 'common']);
  const { user, logout } = useAuth();
  const { currentLabel } = useLanguage();
  const [languageOpen, setLanguageOpen] = useState(false);
  const isCorporate = user?.accountType === 'corporate';
  const initials = `${user?.firstName?.[0] ?? ''}${user?.lastName?.[0] ?? ''}`.toUpperCase();

  function handleLogout() {
    Alert.alert(t('auth:logout.confirmTitle'), t('auth:logout.confirmMessage'), [
      { text: t('common:actions.cancel'), style: 'cancel' },
      { text: t('auth:login.submit'), style: 'destructive', onPress: () => void logout() },
    ]);
  }

  return (
    <Screen>
      <ScreenHeader title={t('auth:settings.title')} subtitle={t('auth:settings.subtitle')} />

      <ScrollView
        contentContainerClassName="gap-5 px-4"
        contentContainerStyle={{ paddingBottom: TAB_BAR_CONTENT_INSET }}
        showsVerticalScrollIndicator={false}
      >
        <Card className="items-center gap-3 py-6">
          <View className="h-16 w-16 items-center justify-center rounded-full bg-primary">
            <Text className="text-xl font-bold text-primary-foreground">{initials || '?'}</Text>
          </View>
          <View className="items-center gap-0.5">
            <Text className="text-lg font-semibold text-foreground">
              {user?.firstName} {user?.lastName}
            </Text>
            <Text className="text-sm text-muted-foreground">{user?.email}</Text>
          </View>
        </Card>

        <Section title={t('auth:settings.profileSection')}>
          <ProfileRow icon={User} label={t('auth:register.firstName')} value={user?.firstName} />
          <Separator />
          <ProfileRow icon={User} label={t('auth:register.lastName')} value={user?.lastName} />
          <Separator />
          <ProfileRow icon={Mail} label={t('auth:login.email')} value={user?.email} />
          <Separator />
          <ProfileRow icon={Phone} label={t('auth:register.phone')} value={user?.phone} />
        </Section>

        <Section title={t('auth:settings.languageSection')}>
          <ProfileRow
            icon={Globe}
            label={t('common:language.label')}
            value={currentLabel}
            onPress={() => setLanguageOpen(true)}
          />
        </Section>

        {isCorporate && (
          <Section title={t('auth:settings.companySection')}>
            <ProfileRow icon={Building2} label={t('farms:onboarding.companyName')} value={user?.companyName} />
            <Separator />
            <ProfileRow icon={Building2} label={t('farms:onboarding.taxNumber')} value={user?.taxNumber} />
            <Separator />
            <ProfileRow icon={Building2} label={t('farms:onboarding.taxOffice')} value={user?.taxOffice} />
          </Section>
        )}

        <Button variant="destructive" onPress={handleLogout} className="mt-1">
          <Icon as={LogOut} size={18} className="text-white" />
          {t('common:actions.logout')}
        </Button>
      </ScrollView>

      <LanguagePickerSheet open={languageOpen} onOpenChange={setLanguageOpen} />
    </Screen>
  );
}
