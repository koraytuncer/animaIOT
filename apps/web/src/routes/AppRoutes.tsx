import { Routes, Route, Navigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ProtectedRoute } from '@/components/common/ProtectedRoute';
import { RequireFarm } from '@/components/common/RequireFarm';
import { ProtectedPartnerRoute } from '@/components/common/ProtectedPartnerRoute';
import { RequirePartnerProfile } from '@/components/common/RequirePartnerProfile';
import { AuthLayout } from '@/core/layouts/AuthLayout';
import { MainLayout } from '@/core/layouts/MainLayout';
import { PartnerLayout } from '@/core/layouts/PartnerLayout';
import { LoginContainer } from '@/features/auth/containers/LoginContainer';
import { RegisterContainer } from '@/features/auth/containers/RegisterContainer';
import { SettingsContainer } from '@/features/auth/containers/SettingsContainer';
import { OnboardingContainer } from '@/features/farms/containers/OnboardingContainer';
import { FarmsContainer } from '@/features/farms/containers/FarmsContainer';
import { AnimalsContainer } from '@/features/animals/containers/AnimalsContainer';
import { AnimalDetailContainer } from '@/features/animals/containers/AnimalDetailContainer';
import { DevicesContainer } from '@/features/devices/containers/DevicesContainer';
import { DashboardContainer } from '@/features/dashboard/containers/DashboardContainer';
import { PartnerLoginContainer } from '@/features/partner-auth/containers/PartnerLoginContainer';
import { PartnerOnboardingContainer } from '@/features/partner-auth/containers/PartnerOnboardingContainer';
import { PartnerDevicesContainer } from '@/features/partner-devices/containers/PartnerDevicesContainer';
import { PartnerDeviceDetailContainer } from '@/features/partner-devices/containers/PartnerDeviceDetailContainer';
import { PartnerSettingsContainer } from '@/features/partner-settings/containers/PartnerSettingsContainer';
import { PartnerAlarmRulesContainer } from '@/features/partner-alarm-rules/containers/PartnerAlarmRulesContainer';
import { PartnerTicketsContainer } from '@/features/partner-tickets/containers/PartnerTicketsContainer';
import { PartnerTicketDetailContainer } from '@/features/partner-tickets/containers/PartnerTicketDetailContainer';
import { ROUTES, PARTNER_ROUTES } from './paths';

export function AppRoutes() {
  const { t } = useTranslation('auth');
  const { t: tf } = useTranslation('partner');

  return (
    <Routes>
      {/* Auth — bireysel */}
      <Route element={<AuthLayout title={t('login.title')} />}>
        <Route path={ROUTES.login} element={<LoginContainer />} />
      </Route>
      <Route element={<AuthLayout title={t('register.title')} />}>
        <Route path={ROUTES.register} element={<RegisterContainer />} />
      </Route>

      {/* Auth — partner (kayıt yalnızca admin tarafından; self-registration yok) */}
      <Route element={<AuthLayout title={tf('auth.loginTitle')} />}>
        <Route path={PARTNER_ROUTES.login} element={<PartnerLoginContainer />} />
      </Route>

      {/* Onboarding — çiftliği olmayan kullanıcılar */}
      <Route
        path={ROUTES.onboarding}
        element={
          <ProtectedRoute>
            <OnboardingContainer />
          </ProtectedRoute>
        }
      />

      {/* Partner onboarding — profil tamamlanmamış partner */}
      <Route
        path={PARTNER_ROUTES.onboarding}
        element={
          <ProtectedPartnerRoute>
            <PartnerOnboardingContainer />
          </ProtectedPartnerRoute>
        }
      />

      {/* Dashboard — çiftlik yoksa onboarding'e yönlendirir */}
      <Route
        element={
          <ProtectedRoute>
            <RequireFarm>
              <MainLayout />
            </RequireFarm>
          </ProtectedRoute>
        }
      >
        <Route path={ROUTES.home} element={<DashboardContainer />} />
        <Route path={ROUTES.farms} element={<FarmsContainer />} />
        <Route path={ROUTES.animals} element={<AnimalsContainer />} />
        <Route path={ROUTES.animalDetail} element={<AnimalDetailContainer />} />
        <Route path={ROUTES.devices} element={<DevicesContainer />} />
        <Route path={ROUTES.settings} element={<SettingsContainer />} />
      </Route>

      {/* Partner korumalı alanı — profil eksikse onboarding'e yönlendirir */}
      <Route
        element={
          <ProtectedPartnerRoute>
            <RequirePartnerProfile>
              <PartnerLayout />
            </RequirePartnerProfile>
          </ProtectedPartnerRoute>
        }
      >
        <Route path="/partner" element={<Navigate to={PARTNER_ROUTES.devices} replace />} />
        <Route path={PARTNER_ROUTES.devices} element={<PartnerDevicesContainer />} />
        <Route path={PARTNER_ROUTES.deviceDetail} element={<PartnerDeviceDetailContainer />} />
        <Route path={PARTNER_ROUTES.tickets} element={<PartnerTicketsContainer />} />
        <Route path={PARTNER_ROUTES.ticketDetail} element={<PartnerTicketDetailContainer />} />
        <Route path={PARTNER_ROUTES.alarmRules} element={<PartnerAlarmRulesContainer />} />
        <Route path={PARTNER_ROUTES.settings} element={<PartnerSettingsContainer />} />
      </Route>

      <Route path="*" element={<Navigate to={ROUTES.home} replace />} />
    </Routes>
  );
}
