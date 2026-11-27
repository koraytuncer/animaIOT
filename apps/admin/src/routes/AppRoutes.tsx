import { lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { ProtectedRoute } from '@/components/common/ProtectedRoute';
import { RequireRole } from '@/components/common/RequireRole';
import { AuthLayout } from '@/core/layouts/AuthLayout';
import { MainLayout } from '@/core/layouts/MainLayout';

import { ROUTE_TITLES } from '@/lib/adminCopy';
import { ROUTES } from './paths';

// Sayfalar route bazında ayrı paketlere bölünür — ilk yüklemede yalnızca açılan sayfanın kodu iner.
const LoginContainer = lazy(() => import('@/features/auth/containers/LoginContainer').then((m) => ({ default: m.LoginContainer })));
const ForgotPasswordContainer = lazy(() => import('@/features/auth/containers/ForgotPasswordContainer').then((m) => ({ default: m.ForgotPasswordContainer })));
const ResetPasswordContainer = lazy(() => import('@/features/auth/containers/ResetPasswordContainer').then((m) => ({ default: m.ResetPasswordContainer })));
const DashboardContainer = lazy(() => import('@/features/dashboard/containers/DashboardContainer').then((m) => ({ default: m.DashboardContainer })));
const PartnersContainer = lazy(() => import('@/features/partners/containers/PartnersContainer').then((m) => ({ default: m.PartnersContainer })));
const PartnerDetailContainer = lazy(() => import('@/features/partners/containers/PartnerDetailContainer').then((m) => ({ default: m.PartnerDetailContainer })));
const DevicesContainer = lazy(() => import('@/features/devices/containers/DevicesContainer').then((m) => ({ default: m.DevicesContainer })));
const TicketsContainer = lazy(() => import('@/features/tickets/containers/TicketsContainer').then((m) => ({ default: m.TicketsContainer })));
const TicketDetailContainer = lazy(() => import('@/features/tickets/containers/TicketDetailContainer').then((m) => ({ default: m.TicketDetailContainer })));
const AccountContainer = lazy(() => import('@/features/account/containers/AccountContainer').then((m) => ({ default: m.AccountContainer })));
const FirmwareContainer = lazy(() => import('@/features/firmware/containers/FirmwareContainer').then((m) => ({ default: m.FirmwareContainer })));
const FirmwareDetailContainer = lazy(() => import('@/features/firmware/containers/FirmwareDetailContainer').then((m) => ({ default: m.FirmwareDetailContainer })));
const AuditLogsContainer = lazy(() => import('@/features/audit-logs/containers/AuditLogsContainer').then((m) => ({ default: m.AuditLogsContainer })));
const AdminUsersContainer = lazy(() => import('@/features/admin-users/containers/AdminUsersContainer').then((m) => ({ default: m.AdminUsersContainer })));
const IntegrationsContainer = lazy(() => import('@/features/integrations/containers/IntegrationsContainer').then((m) => ({ default: m.IntegrationsContainer })));
const IntegrationDetailContainer = lazy(() => import('@/features/integrations/containers/IntegrationDetailContainer').then((m) => ({ default: m.IntegrationDetailContainer })));
const SettingsContainer = lazy(() => import('@/features/settings/containers/SettingsContainer').then((m) => ({ default: m.SettingsContainer })));
const ConfigProfilesContainer = lazy(() => import('@/features/config-profiles/containers/ConfigProfilesContainer').then((m) => ({ default: m.ConfigProfilesContainer })));
const AlarmRulesContainer = lazy(() => import('@/features/alarm-rules/containers/AlarmRulesContainer').then((m) => ({ default: m.AlarmRulesContainer })));
const OtaContainer = lazy(() => import('@/features/ota/containers/OtaContainer').then((m) => ({ default: m.OtaContainer })));
const OtaDetailContainer = lazy(() => import('@/features/ota/containers/OtaDetailContainer').then((m) => ({ default: m.OtaDetailContainer })));
// Özellik kapalıyken import derleme zamanında elenir — simülatör kodu production paketine girmez.
const SimulatorContainer = __SIMULATOR_ENABLED__
  ? lazy(() => import('@/features/simulator/containers/SimulatorContainer').then((m) => ({ default: m.SimulatorContainer })))
  : null;
const GatewaysContainer = lazy(() => import('@/features/gateways/containers/GatewaysContainer').then((m) => ({ default: m.GatewaysContainer })));
const GatewayDetailContainer = lazy(() => import('@/features/gateways/containers/GatewayDetailContainer').then((m) => ({ default: m.GatewayDetailContainer })));

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<AuthLayout title={ROUTE_TITLES.login} />}>
        <Route path={ROUTES.login} element={<LoginContainer />} />
      </Route>
      <Route element={<AuthLayout title={ROUTE_TITLES.forgotPassword} />}>
        <Route path={ROUTES.forgotPassword} element={<ForgotPasswordContainer />} />
      </Route>
      <Route element={<AuthLayout title={ROUTE_TITLES.resetPassword} />}>
        <Route path={ROUTES.resetPassword} element={<ResetPasswordContainer />} />
      </Route>

      <Route
        element={
          <ProtectedRoute>
            <MainLayout />
          </ProtectedRoute>
        }
      >
        <Route path={ROUTES.home} element={<DashboardContainer />} />
        <Route path={ROUTES.partners} element={<PartnersContainer />} />
        <Route path={ROUTES.partnerDetail} element={<PartnerDetailContainer />} />
        <Route path={ROUTES.devices} element={<DevicesContainer />} />
        <Route path={ROUTES.tickets} element={<TicketsContainer />} />
        <Route path={ROUTES.ticketDetail} element={<TicketDetailContainer />} />
        <Route path={ROUTES.account} element={<AccountContainer />} />
        <Route path={ROUTES.firmware} element={<FirmwareContainer />} />
        <Route path={ROUTES.firmwareDetail} element={<FirmwareDetailContainer />} />
        <Route path={ROUTES.auditLogs} element={<AuditLogsContainer />} />
        <Route path={ROUTES.adminUsers} element={<AdminUsersContainer />} />
        <Route path={ROUTES.integrations} element={<IntegrationsContainer />} />
        <Route path={ROUTES.integrationDetail} element={<IntegrationDetailContainer />} />
        <Route path={ROUTES.settings} element={<SettingsContainer />} />
        <Route path={ROUTES.configProfiles} element={<ConfigProfilesContainer />} />
        <Route path={ROUTES.ota} element={<OtaContainer />} />
        <Route path={ROUTES.otaDetail} element={<OtaDetailContainer />} />
        <Route path={ROUTES.alarmRules} element={<AlarmRulesContainer />} />
        {/* Simülatör: yalnızca özellik açıkken ve yönetim rolüne */}
        {SimulatorContainer && (
          <Route
            path={ROUTES.simulator}
            element={
              <RequireRole level="manage">
                <SimulatorContainer />
              </RequireRole>
            }
          />
        )}
        <Route path={ROUTES.gateways} element={<GatewaysContainer />} />
        <Route path={ROUTES.gatewayDetail} element={<GatewayDetailContainer />} />
      </Route>

      <Route path="*" element={<Navigate to={ROUTES.home} replace />} />
    </Routes>
  );
}
