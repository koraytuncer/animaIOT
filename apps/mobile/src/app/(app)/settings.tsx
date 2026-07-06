import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { Alert, ScrollView, View } from 'react-native';
import { Button, Card, CardContent, Text } from '@/components/ui';
import { Screen } from '@/components/common/Screen';
import { ScreenHeader } from '@/components/common/ScreenHeader';
import { useAuth } from '@/features/auth/hooks/useAuth';

function InfoRow({ label, value }: { label: string; value?: string }) {
  return (
    <View className="flex-row items-center justify-between border-b border-border/50 py-3">
      <Text className="text-sm text-muted-foreground">{label}</Text>
      <Text className="text-sm font-semibold text-foreground">{value || '—'}</Text>
    </View>
  );
}

export default function SettingsScreen() {
  const { t } = useTranslation('auth');
  const { user, logout } = useAuth();
  const isCorporate = user?.accountType === 'corporate';

  function handleLogout() {
    Alert.alert(t('logout.confirmTitle', { defaultValue: 'Çıkış Yap' }), t('logout.confirmMessage', { defaultValue: 'Çıkış yapmak istediğinize emin misiniz?' }), [
      { text: t('common:actions.cancel', { defaultValue: 'İptal' }), style: 'cancel' },
      { text: t('login.submit', { defaultValue: 'Çıkış Yap' }), style: 'destructive', onPress: () => void logout() },
    ]);
  }

  return (
    <Screen>
      <ScreenHeader title={t('settings.title')} subtitle={t('settings.subtitle')} />
      <ScrollView contentContainerClassName="px-4 pb-4 gap-4">
        <Card>
        <CardContent>
          <InfoRow label={t('register.firstName')} value={user?.firstName} />
          <InfoRow label={t('register.lastName')} value={user?.lastName} />
          <InfoRow label={t('login.email')} value={user?.email} />
          <InfoRow label={t('register.phone')} value={user?.phone} />
        </CardContent>
      </Card>

      {isCorporate && (
        <Card>
          <CardContent>
            <Text className="mb-2 text-base font-semibold text-foreground">{t('settings.companySection')}</Text>
            <InfoRow value={user?.companyName} label={t('onboarding.companyName', { ns: 'farms' })} />
            <InfoRow value={user?.taxNumber} label={t('onboarding.taxNumber', { ns: 'farms' })} />
            <InfoRow value={user?.taxOffice} label={t('onboarding.taxOffice', { ns: 'farms' })} />
          </CardContent>
        </Card>
      )}

        <Button variant="destructive" onPress={handleLogout} className="mt-2">
          <Ionicons name="log-out-outline" size={18} color="#fff" />
          {t('actions.logout', { defaultValue: 'Çıkış Yap', ns: 'common' })}
        </Button>
      </ScrollView>
    </Screen>
  );
}
