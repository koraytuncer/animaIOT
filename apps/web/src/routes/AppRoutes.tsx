import { lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ProtectedRoute } from '@/components/common/ProtectedRoute';
import { RequireFarm } from '@/components/common/RequireFarm';
import { ProtectedPartnerRoute } from '@/components/common/ProtectedPartnerRoute';
import { RequirePartnerProfile } from '@/components/common/RequirePartnerProfile';
import { AuthLayout } from '@/core/layouts/AuthLayout';
import { MainLayout } from '@/core/layouts/MainLayout';
import { PartnerLayout } from '@/core/layouts/PartnerLayout';
import { ROUTES, PARTNER_ROUTES } from './paths';

// Sayfalar route bazında ayrı paketlere bölünür — ilk yüklemede yalnızca açılan sayfanın kodu iner.
const LoginContainer = lazy(() => import('@/features/auth/containers/LoginContainer').then((m) => ({ default: m.LoginContainer })));
const RegisterContainer = lazy(() => import('@/features/auth/containers/RegisterContainer').then((m) => ({ default: m.RegisterContainer })));
const ForgotPasswordContainer = lazy(() => import('@/features/auth/containers/ForgotPasswordContainer').then((m) => ({ default: m.ForgotPasswordContainer })));
const ResetPasswordContainer = lazy(() => import('@/features/auth/containers/ResetPasswordContainer').then((m) => ({ default: m.ResetPasswordContainer })));
const SettingsContainer = lazy(() => import('@/features/auth/containers/SettingsContainer').then((m) => ({ default: m.SettingsContainer })));
const OnboardingContainer = lazy(() => import('@/features/farms/containers/OnboardingContainer').then((m) => ({ default: m.OnboardingContainer })));
const FarmsContainer = lazy(() => import('@/features/farms/containers/FarmsContainer').then((m) => ({ default: m.FarmsContainer })));
const AnimalsContainer = lazy(() => import('@/features/animals/containers/AnimalsContainer').then((m) => ({ default: m.AnimalsContainer })));
const AnimalDetailContainer = lazy(() => import('@/features/animals/containers/AnimalDetailContainer').then((m) => ({ default: m.AnimalDetailContainer })));
const DevicesContainer = lazy(() => import('@/features/devices/containers/DevicesContainer').then((m) => ({ default: m.DevicesContainer })));
const DashboardContainer = lazy(() => import('@/features/dashboard/containers/DashboardContainer').then((m) => ({ default: m.DashboardContainer })));
const PartnerLoginContainer = lazy(() => import('@/features/partner-auth/containers/PartnerLoginContainer').then((m) => ({ default: m.PartnerLoginContainer })));
const PartnerForgotPasswordContainer = lazy(() => import('@/features/partner-auth/containers/PartnerForgotPasswordContainer').then((m) => ({ default: m.PartnerForgotPasswordContainer })));
const PartnerResetPasswordContainer = lazy(() => import('@/features/partner-auth/containers/PartnerResetPasswordContainer').then((m) => ({ default: m.PartnerResetPasswordContainer })));
const PartnerOnboardingContainer = lazy(() => import('@/features/partner-auth/containers/PartnerOnboardingContainer').then((m) => ({ default: m.PartnerOnboardingContainer })));
const PartnerDevicesContainer = lazy(() => import('@/features/partner-devices/containers/PartnerDevicesContainer').then((m) => ({ default: m.PartnerDevicesContainer })));
const PartnerDeviceDetailContainer = lazy(() => import('@/features/partner-devices/containers/PartnerDeviceDetailContainer').then((m) => ({ default: m.PartnerDeviceDetailContainer })));
const PartnerSettingsContainer = lazy(() => import('@/features/partner-settings/containers/PartnerSettingsContainer').then((m) => ({ default: m.PartnerSettingsContainer })));
const PartnerAlarmRulesContainer = lazy(() => import('@/features/partner-alarm-rules/containers/PartnerAlarmRulesContainer').then((m) => ({ default: m.PartnerAlarmRulesContainer })));
const PartnerTicketsContainer = lazy(() => import('@/features/partner-tickets/containers/PartnerTicketsContainer').then((m) => ({ default: m.PartnerTicketsContainer })));
const PartnerTicketDetailContainer = lazy(() => import('@/features/partner-tickets/containers/PartnerTicketDetailContainer').then((m) => ({ default: m.PartnerTicketDetailContainer })));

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
      <Route element={<AuthLayout title={t('forgotPassword.title')} />}>
        <Route path={ROUTES.forgotPassword} element={<ForgotPasswordContainer />} />
      </Route>
      <Route element={<AuthLayout title={t('resetPassword.title')} />}>
        <Route path={ROUTES.resetPassword} element={<ResetPasswordContainer />} />
      </Route>

      {/* Auth — partner (kayıt yalnızca admin tarafından; self-registration yok) */}
      <Route element={<AuthLayout title={tf('auth.loginTitle')} />}>
        <Route path={PARTNER_ROUTES.login} element={<PartnerLoginContainer />} />
      </Route>
      <Route element={<AuthLayout title={tf('auth.forgotPasswordTitle')} />}>
        <Route path={PARTNER_ROUTES.forgotPassword} element={<PartnerForgotPasswordContainer />} />
      </Route>
      <Route element={<AuthLayout title={tf('auth.resetPasswordTitle')} />}>
        <Route path={PARTNER_ROUTES.resetPassword} element={<PartnerResetPasswordContainer />} />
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
