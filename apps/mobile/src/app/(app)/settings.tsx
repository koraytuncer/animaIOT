import { Building2, ChevronRight, Globe, LogOut, Mail, Phone, User } from 'lucide-react-native';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Pressable, ScrollView, View } from 'react-native';
import { Button, Card, CardContent, Icon, Separator, Text } from '@/components/ui';
import { Screen } from '@/components/common/Screen';
import { ScreenHeader } from '@/components/common/ScreenHeader';
import { LanguagePickerSheet, ScreenScroll } from '@/components/widgets';
import { softShadow } from '@/lib/styles';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useLanguage } from '@/i18n/useLanguage';

function ProfileRow({
  icon,
  label,
  value,
  onPress,
}: {
  icon: React.ComponentProps<typeof Icon>['as'];
  label: string;
  value?: string;
  onPress?: () => void;
}) {
  const content = (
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
      {onPress ? <Icon as={ChevronRight} size={16} className="text-muted-foreground" /> : null}
    </View>
  );

  if (onPress) {
    return (
      <Pressable onPress={onPress} className="active:opacity-70">
        {content}
      </Pressable>
    );
  }

  return content;
}

export default function SettingsScreen() {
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

      <ScreenScroll>
        <ScrollView contentContainerClassName="gap-4 px-4" showsVerticalScrollIndicator={false}>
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
              <Text className="mb-1 text-sm font-semibold text-foreground">{t('auth:settings.profileSection')}</Text>
              <ProfileRow icon={User} label={t('auth:register.firstName')} value={user?.firstName} />
              <Separator />
              <ProfileRow icon={User} label={t('auth:register.lastName')} value={user?.lastName} />
              <Separator />
              <ProfileRow icon={Mail} label={t('auth:login.email')} value={user?.email} />
              <Separator />
              <ProfileRow icon={Phone} label={t('auth:register.phone')} value={user?.phone} />
            </CardContent>
          </Card>

          <Card style={softShadow}>
            <CardContent className="gap-0">
              <Text className="mb-1 text-sm font-semibold text-foreground">{t('auth:settings.languageSection')}</Text>
              <ProfileRow
                icon={Globe}
                label={t('common:language.label')}
                value={currentLabel}
                onPress={() => setLanguageOpen(true)}
              />
            </CardContent>
          </Card>

          {isCorporate && (
            <Card style={softShadow}>
              <CardContent className="gap-0">
                <View className="mb-1 flex-row items-center gap-2">
                  <Icon as={Building2} size={16} className="text-foreground" />
                  <Text className="text-sm font-semibold text-foreground">{t('auth:settings.companySection')}</Text>
                </View>
                <ProfileRow
                  icon={Building2}
                  label={t('farms:onboarding.companyName')}
                  value={user?.companyName}
                />
                <Separator />
                <ProfileRow
                  icon={Building2}
                  label={t('farms:onboarding.taxNumber')}
                  value={user?.taxNumber}
                />
                <Separator />
                <ProfileRow
                  icon={Building2}
                  label={t('farms:onboarding.taxOffice')}
                  value={user?.taxOffice}
                />
              </CardContent>
            </Card>
          )}

          <Button variant="destructive" onPress={handleLogout} className="mt-2">
            <Icon as={LogOut} size={18} className="text-white" />
            {t('common:actions.logout')}
          </Button>
        </ScrollView>
      </ScreenScroll>

      <LanguagePickerSheet open={languageOpen} onOpenChange={setLanguageOpen} />
    </Screen>
  );
}
