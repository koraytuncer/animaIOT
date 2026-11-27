import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, Text, View } from 'react-native';
import { useConfirm } from '@/components/ConfirmDialog';
import { useLanguage } from '@/i18n/useLanguage';
import { Row, ScreenHeader, Section, useScreenScroll } from '@/ui';
import { ChangePasswordSheet } from '../components/ChangePasswordSheet';
import { LanguagePickerSheet } from '../components/LanguagePickerSheet';
import { useAuth } from '../hooks/useAuth';

/** Ayarlar — profil bilgileri, dil, güvenlik ve çıkış; hepsi gruplu satırlarla. */
export function SettingsContainer() {
  const { t } = useTranslation(['auth', 'common']);
  const scroll = useScreenScroll();
  const { user, logout } = useAuth();
  const { currentLabel } = useLanguage();
  const { confirm, dialog } = useConfirm();
  const [languageOpen, setLanguageOpen] = useState(false);
  const [passwordOpen, setPasswordOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const isCorporate = user?.accountType === 'corporate';

  function handleLogout() {
    confirm({
      title: t('auth:logout.confirmTitle'),
      description: t('auth:logout.confirmMessage'),
      confirmLabel: t('common:actions.logout'),
      destructive: true,
      onConfirm: () => {
        setLoggingOut(true);
        // Oturum temizlenince (app) layout'u login'e yönlendirir.
        void logout();
      },
    });
  }

  return (
    <>
      <ScreenHeader large title={t('auth:settings.title')} />
      <ScrollView {...scroll}>
        {/* Profil özeti */}
        <View className="gap-1 px-4">
          <Text numberOfLines={1} className="text-xl font-semibold text-foreground">
            {user?.firstName} {user?.lastName}
          </Text>
          <Text numberOfLines={1} className="text-base text-muted-foreground">
            {user?.email}
          </Text>
        </View>

        <Section title={t('auth:settings.profileSection')}>
          <Row title={t('auth:register.firstName')} value={user?.firstName || '—'} />
          <Row title={t('auth:register.lastName')} value={user?.lastName || '—'} />
          <Row title={t('auth:login.email')} value={user?.email || '—'} />
          <Row title={t('auth:register.phone')} value={user?.phone || '—'} />
        </Section>

        {isCorporate ? (
          <Section title={t('auth:settings.companySection')}>
            <Row title={t('farms:onboarding.companyName')} value={user?.companyName || '—'} />
            <Row title={t('farms:onboarding.taxNumber')} value={user?.taxNumber || '—'} />
            <Row title={t('farms:onboarding.taxOffice')} value={user?.taxOffice || '—'} />
          </Section>
        ) : null}

        <Section title={t('auth:settings.languageSection')}>
          <Row
            title={t('common:language.label')}
            value={currentLabel}
            chevron
            onPress={() => setLanguageOpen(true)}
          />
        </Section>

        <Section title={t('auth:settings.securitySection')} footer={t('auth:settings.passwordHint')}>
          <Row title={t('auth:changePassword.title')} chevron onPress={() => setPasswordOpen(true)} />
        </Section>

        <Section>
          {/* Çıkış sürerken satır pasif — çift dokunuşta iki istek gitmesin. */}
          <Row title={t('common:actions.logout')} tone="destructive" onPress={handleLogout} disabled={loggingOut} />
        </Section>
      </ScrollView>

      <LanguagePickerSheet open={languageOpen} onOpenChange={setLanguageOpen} />
      <ChangePasswordSheet open={passwordOpen} onOpenChange={setPasswordOpen} />
      {dialog}
    </>
  );
}
