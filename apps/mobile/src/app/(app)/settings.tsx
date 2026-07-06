import { Bell, Building2, LogOut, Mail, Phone, User } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { Alert, ScrollView, View } from 'react-native';
import { Button, Card, CardContent, Icon, Separator, Text } from '@/components/ui';
import { Screen } from '@/components/common/Screen';
import { ScreenHeader } from '@/components/common/ScreenHeader';
import { ScreenScroll } from '@/components/widgets';
import { softShadow } from '@/lib/styles';
import { useAuth } from '@/features/auth/hooks/useAuth';

function ProfileRow({
  icon,
  label,
  value,
}: {
  icon: React.ComponentProps<typeof Icon>['as'];
  label: string;
  value?: string;
}) {
  return (
    <View className="flex-row items-center gap-3 py-3">
      <View className="h-9 w-9 items-center justify-center rounded-xl bg-secondary">
        <Icon as={icon} size={16} className="text-muted-foreground" />
      </View>
      <View className="min-w-0 flex-1">
        <Text className="text-xs text-muted-foreground">{label}</Text>
        <Text className="text-sm font-medium text-foreground" numberOfLines={1}>
          {value || '—'}
        </Text>
      </View>
    </View>
  );
}

export default function SettingsScreen() {
  const { t } = useTranslation('auth');
  const { user, logout } = useAuth();
  const isCorporate = user?.accountType === 'corporate';
  const initials = `${user?.firstName?.[0] ?? ''}${user?.lastName?.[0] ?? ''}`.toUpperCase();

  function handleLogout() {
    Alert.alert(t('logout.confirmTitle'), t('logout.confirmMessage'), [
      { text: t('common:actions.cancel'), style: 'cancel' },
      { text: t('login.submit'), style: 'destructive', onPress: () => void logout() },
    ]);
  }

  return (
    <Screen>
      <ScreenHeader title={t('settings.title')} subtitle={t('settings.subtitle')} />

      <ScreenScroll>
        <ScrollView contentContainerClassName="gap-4 px-4" showsVerticalScrollIndicator={false}>
          {/* Profil hero */}
          <Card style={softShadow} className="items-center gap-3 py-6">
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

          <Card style={softShadow}>
            <CardContent className="gap-0">
              <Text className="mb-1 text-sm font-semibold text-foreground">{t('settings.profileSection')}</Text>
              <ProfileRow icon={User} label={t('register.firstName')} value={user?.firstName} />
              <Separator />
              <ProfileRow icon={User} label={t('register.lastName')} value={user?.lastName} />
              <Separator />
              <ProfileRow icon={Mail} label={t('login.email')} value={user?.email} />
              <Separator />
              <ProfileRow icon={Phone} label={t('register.phone')} value={user?.phone} />
            </CardContent>
          </Card>

          {isCorporate && (
            <Card style={softShadow}>
              <CardContent className="gap-0">
                <View className="mb-1 flex-row items-center gap-2">
                  <Icon as={Building2} size={16} className="text-foreground" />
                  <Text className="text-sm font-semibold text-foreground">{t('settings.companySection')}</Text>
                </View>
                <ProfileRow
                  icon={Building2}
                  label={t('onboarding.companyName', { ns: 'farms' })}
                  value={user?.companyName}
                />
                <Separator />
                <ProfileRow
                  icon={Building2}
                  label={t('onboarding.taxNumber', { ns: 'farms' })}
                  value={user?.taxNumber}
                />
                <Separator />
                <ProfileRow
                  icon={Building2}
                  label={t('onboarding.taxOffice', { ns: 'farms' })}
                  value={user?.taxOffice}
                />
              </CardContent>
            </Card>
          )}

          <Card style={softShadow}>
            <CardContent>
              <View className="flex-row items-center gap-2">
                <Icon as={Bell} size={16} className="text-muted-foreground" />
                <Text className="text-sm text-muted-foreground">{t('settings.comingSoon')}</Text>
              </View>
            </CardContent>
          </Card>

          <Button variant="destructive" onPress={handleLogout} className="mt-2">
            <Icon as={LogOut} size={18} className="text-white" />
            {t('actions.logout', { ns: 'common' })}
          </Button>
        </ScrollView>
      </ScreenScroll>
    </Screen>
  );
}
