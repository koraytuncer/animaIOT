import { Avatar, Frame, Item, Text } from 'panelui-native';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useConfirm } from '@/components/ConfirmDialog';
import { InfoRow } from '@/components/InfoRow';
import { Page } from '@/components/Page';
import { useLanguage } from '@/i18n/useLanguage';
import { LogoutIcon } from '@/lib/icons';
import { ChangePasswordSheet } from '../components/ChangePasswordSheet';
import { LanguagePickerSheet } from '../components/LanguagePickerSheet';
import { useAuth } from '../hooks/useAuth';

export function SettingsContainer() {
  const { t } = useTranslation(['auth', 'common']);
  const insets = useSafeAreaInsets();
  const { user, logout } = useAuth();
  const { currentLabel } = useLanguage();
  const { confirm, dialog } = useConfirm();
  const [languageOpen, setLanguageOpen] = useState(false);
  const [passwordOpen, setPasswordOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const isCorporate = user?.accountType === 'corporate';
  const initials = `${user?.firstName?.[0] ?? ''}${user?.lastName?.[0] ?? ''}`.toLocaleUpperCase();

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
      <Page title={t('auth:settings.title')}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: insets.bottom + 32, gap: 16 }}
        >
          {/* Profil özeti */}
          <Item>
            <Item.Media>
              <Avatar size="lg" fallback={initials || '?'} />
            </Item.Media>
            <Item.Content>
              <Item.Title numberOfLines={1}>
                {user?.firstName} {user?.lastName}
              </Item.Title>
              <Item.Description numberOfLines={1}>{user?.email}</Item.Description>
            </Item.Content>
          </Item>

          <Frame>
            <Frame.Header>
              <Frame.Title>{t('auth:settings.profileSection')}</Frame.Title>
            </Frame.Header>
            <Frame.Panel>
              <InfoRow label={t('auth:register.firstName')} value={user?.firstName} />
              <InfoRow label={t('auth:register.lastName')} value={user?.lastName} />
              <InfoRow label={t('auth:login.email')} value={user?.email} />
              <InfoRow label={t('auth:register.phone')} value={user?.phone} />
            </Frame.Panel>
          </Frame>

          {isCorporate ? (
            <Frame>
              <Frame.Header>
                <Frame.Title>{t('auth:settings.companySection')}</Frame.Title>
              </Frame.Header>
              <Frame.Panel>
                <InfoRow label={t('farms:onboarding.companyName')} value={user?.companyName} />
                <InfoRow label={t('farms:onboarding.taxNumber')} value={user?.taxNumber} />
                <InfoRow label={t('farms:onboarding.taxOffice')} value={user?.taxOffice} />
              </Frame.Panel>
            </Frame>
          ) : null}

          <Frame>
            <Frame.Header>
              <Frame.Title>{t('auth:settings.languageSection')}</Frame.Title>
            </Frame.Header>
            <Frame.Panel>
              <Frame.Row chevron onPress={() => setLanguageOpen(true)}>
                <Frame.Content>
                  <Frame.Title>{t('common:language.label')}</Frame.Title>
                </Frame.Content>
                <Frame.Actions>
                  <Text size="sm" muted>
                    {currentLabel}
                  </Text>
                </Frame.Actions>
              </Frame.Row>
            </Frame.Panel>
          </Frame>

          <Frame>
            <Frame.Header>
              <Frame.Title>{t('auth:settings.securitySection')}</Frame.Title>
            </Frame.Header>
            <Frame.Panel>
              <Frame.Row chevron onPress={() => setPasswordOpen(true)}>
                <Frame.Content>
                  <Frame.Title>{t('auth:changePassword.title')}</Frame.Title>
                  <Frame.Description>{t('auth:settings.passwordHint')}</Frame.Description>
                </Frame.Content>
              </Frame.Row>
              {/* Çıkış sürerken satır pasif — çift dokunuşta iki istek gitmesin. */}
              <Frame.Row onPress={handleLogout} disabled={loggingOut}>
                <Frame.Media>
                  <LogoutIcon tone="destructive" />
                </Frame.Media>
                <Frame.Content>
                  <Frame.Title className="text-destructive">{t('common:actions.logout')}</Frame.Title>
                </Frame.Content>
              </Frame.Row>
            </Frame.Panel>
          </Frame>
        </ScrollView>
      </Page>

      <LanguagePickerSheet open={languageOpen} onOpenChange={setLanguageOpen} />
      <ChangePasswordSheet open={passwordOpen} onOpenChange={setPasswordOpen} />
      {dialog}
    </>
  );
}
