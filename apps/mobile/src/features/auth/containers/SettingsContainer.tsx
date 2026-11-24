import {
  Building2,
  Globe,
  KeyRound,
  Landmark,
  LogOut,
  Mail,
  Phone,
  Receipt,
  User,
} from 'lucide-react-native';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, ScrollView, View } from 'react-native';
import { Button, Icon, Text } from '@/components/ui';
import { Screen } from '@/components/common/Screen';
import { ScreenHeader } from '@/components/common/ScreenHeader';
import { LanguagePickerSheet, ListGroup } from '@/components/widgets';
import { useLanguage } from '@/i18n/useLanguage';
import { ChangePasswordSheet } from '../components/ChangePasswordSheet';
import { ProfileRow } from '../components/ProfileRow';
import { useAuth } from '../hooks/useAuth';

export function SettingsContainer() {
  const { t } = useTranslation(['auth', 'common']);
  const { user, logout } = useAuth();
  const { currentLabel } = useLanguage();
  const [languageOpen, setLanguageOpen] = useState(false);
  const [passwordOpen, setPasswordOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const isCorporate = user?.accountType === 'corporate';
  const initials = `${user?.firstName?.[0] ?? ''}${user?.lastName?.[0] ?? ''}`.toUpperCase();

  function handleLogout() {
    Alert.alert(t('auth:logout.confirmTitle'), t('auth:logout.confirmMessage'), [
      { text: t('common:actions.cancel'), style: 'cancel' },
      {
        text: t('common:actions.logout'),
        style: 'destructive',
        onPress: () => {
          setLoggingOut(true);
          // Oturum temizlenince (app) layout'u login'e yönlendirir.
          void logout();
        },
      },
    ]);
  }

  return (
    <Screen>
      <ScreenHeader title={t('auth:settings.title')} subtitle={t('auth:settings.subtitle')} />

      <ScrollView
        contentContainerClassName="gap-6 px-4 pb-6"
        showsVerticalScrollIndicator={false}
      >
        <View className="flex-row items-center gap-3">
          <View className="h-14 w-14 items-center justify-center rounded-full bg-primary">
            <Text className="text-lg font-bold text-primary-foreground">{initials || '?'}</Text>
          </View>
          <View className="min-w-0 flex-1 gap-0.5">
            <Text className="text-lg font-semibold text-foreground" numberOfLines={1}>
              {user?.firstName} {user?.lastName}
            </Text>
            <Text className="text-sm text-muted-foreground" numberOfLines={1}>
              {user?.email}
            </Text>
          </View>
        </View>

        <ListGroup title={t('auth:settings.profileSection')}>
          <ProfileRow icon={User} label={t('auth:register.firstName')} value={user?.firstName} />
          <ProfileRow icon={User} label={t('auth:register.lastName')} value={user?.lastName} />
          <ProfileRow icon={Mail} label={t('auth:login.email')} value={user?.email} />
          <ProfileRow icon={Phone} label={t('auth:register.phone')} value={user?.phone} />
        </ListGroup>

        <ListGroup title={t('auth:settings.languageSection')}>
          <ProfileRow
            icon={Globe}
            label={t('common:language.label')}
            value={currentLabel}
            onPress={() => setLanguageOpen(true)}
          />
        </ListGroup>

        <ListGroup title={t('auth:settings.securitySection')}>
          <ProfileRow
            icon={KeyRound}
            label={t('auth:changePassword.title')}
            value={t('auth:settings.passwordHint')}
            onPress={() => setPasswordOpen(true)}
          />
        </ListGroup>

        {isCorporate ? (
          <ListGroup title={t('auth:settings.companySection')}>
            <ProfileRow icon={Building2} label={t('farms:onboarding.companyName')} value={user?.companyName} />
            <ProfileRow icon={Receipt} label={t('farms:onboarding.taxNumber')} value={user?.taxNumber} />
            <ProfileRow icon={Landmark} label={t('farms:onboarding.taxOffice')} value={user?.taxOffice} />
          </ListGroup>
        ) : null}

        <Button variant="secondary" onPress={handleLogout} loading={loggingOut}>
          <Icon as={LogOut} size={18} className="text-destructive" />
          <Text className="text-sm font-medium text-destructive">{t('common:actions.logout')}</Text>
        </Button>
      </ScrollView>

      <LanguagePickerSheet open={languageOpen} onOpenChange={setLanguageOpen} />
      <ChangePasswordSheet open={passwordOpen} onOpenChange={setPasswordOpen} />
    </Screen>
  );
}
