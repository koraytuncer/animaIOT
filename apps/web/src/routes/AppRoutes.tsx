import { Routes, Route, Navigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ProtectedRoute } from '@/components/common/ProtectedRoute';
import { RequireFarm } from '@/components/common/RequireFarm';
import { ProtectedFirmaRoute } from '@/components/common/ProtectedFirmaRoute';
import { RequireFirmaProfile } from '@/components/common/RequireFirmaProfile';
import { AuthLayout } from '@/core/layouts/AuthLayout';
import { MainLayout } from '@/core/layouts/MainLayout';
import { FirmaLayout } from '@/core/layouts/FirmaLayout';
import { LoginContainer } from '@/features/auth/containers/LoginContainer';
import { RegisterContainer } from '@/features/auth/containers/RegisterContainer';
import { OnboardingContainer } from '@/features/farms/containers/OnboardingContainer';
import { FarmsContainer } from '@/features/farms/containers/FarmsContainer';
import { AnimalsContainer } from '@/features/animals/containers/AnimalsContainer';
import { AnimalDetailContainer } from '@/features/animals/containers/AnimalDetailContainer';
import { DevicesContainer } from '@/features/devices/containers/DevicesContainer';
import { DashboardContainer } from '@/features/dashboard/containers/DashboardContainer';
import { FirmaLoginContainer } from '@/features/firma-auth/containers/FirmaLoginContainer';
import { FirmaOnboardingContainer } from '@/features/firma-auth/containers/FirmaOnboardingContainer';
import { FirmaDevicesContainer } from '@/features/firma-devices/containers/FirmaDevicesContainer';
import { FirmaDeviceDetailContainer } from '@/features/firma-devices/containers/FirmaDeviceDetailContainer';
import { FirmaSettingsContainer } from '@/features/firma-settings/containers/FirmaSettingsContainer';
import { FirmaAlarmRulesContainer } from '@/features/firma-alarm-rules/containers/FirmaAlarmRulesContainer';
import { FirmaTicketsContainer } from '@/features/firma-tickets/containers/FirmaTicketsContainer';
import { FirmaTicketDetailContainer } from '@/features/firma-tickets/containers/FirmaTicketDetailContainer';
import { ROUTES, FIRMA_ROUTES } from './paths';

export function AppRoutes() {
  const { t } = useTranslation('auth');
  const { t: tf } = useTranslation('firma');

  return (
    <Routes>
      {/* Auth — bireysel */}
      <Route element={<AuthLayout title={t('login.title')} />}>
        <Route path={ROUTES.login} element={<LoginContainer />} />
      </Route>
      <Route element={<AuthLayout title={t('register.title')} />}>
        <Route path={ROUTES.register} element={<RegisterContainer />} />
      </Route>

      {/* Auth — firma (kayıt yalnızca admin tarafından; self-registration yok) */}
      <Route element={<AuthLayout title={tf('auth.loginTitle')} />}>
        <Route path={FIRMA_ROUTES.login} element={<FirmaLoginContainer />} />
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

      {/* Firma onboarding — profil tamamlanmamış firma */}
      <Route
        path={FIRMA_ROUTES.onboarding}
        element={
          <ProtectedFirmaRoute>
            <FirmaOnboardingContainer />
          </ProtectedFirmaRoute>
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
      </Route>

      {/* Firma korumalı alanı — profil eksikse onboarding'e yönlendirir */}
      <Route
        element={
          <ProtectedFirmaRoute>
            <RequireFirmaProfile>
              <FirmaLayout />
            </RequireFirmaProfile>
          </ProtectedFirmaRoute>
        }
      >
        <Route path="/firma" element={<Navigate to={FIRMA_ROUTES.devices} replace />} />
        <Route path={FIRMA_ROUTES.devices} element={<FirmaDevicesContainer />} />
        <Route path={FIRMA_ROUTES.deviceDetail} element={<FirmaDeviceDetailContainer />} />
        <Route path={FIRMA_ROUTES.tickets} element={<FirmaTicketsContainer />} />
        <Route path={FIRMA_ROUTES.ticketDetail} element={<FirmaTicketDetailContainer />} />
        <Route path={FIRMA_ROUTES.alarmRules} element={<FirmaAlarmRulesContainer />} />
        <Route path={FIRMA_ROUTES.settings} element={<FirmaSettingsContainer />} />
      </Route>

      <Route path="*" element={<Navigate to={ROUTES.home} replace />} />
    </Routes>
  );
}
