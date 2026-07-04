import { Routes, Route, Navigate } from 'react-router-dom';
import { ProtectedRoute } from '@/components/common/ProtectedRoute';
import { AuthLayout } from '@/core/layouts/AuthLayout';
import { MainLayout } from '@/core/layouts/MainLayout';
import { LoginContainer } from '@/features/auth/containers/LoginContainer';
import { DashboardContainer } from '@/features/dashboard/containers/DashboardContainer';
import { PartnersContainer } from '@/features/partners/containers/PartnersContainer';
import { PartnerDetailContainer } from '@/features/partners/containers/PartnerDetailContainer';
import { DevicesContainer } from '@/features/devices/containers/DevicesContainer';
import { TicketsContainer } from '@/features/tickets/containers/TicketsContainer';
import { TicketDetailContainer } from '@/features/tickets/containers/TicketDetailContainer';
import { AccountContainer } from '@/features/account/containers/AccountContainer';
import { FirmwareContainer } from '@/features/firmware/containers/FirmwareContainer';
import { FirmwareDetailContainer } from '@/features/firmware/containers/FirmwareDetailContainer';
import { AuditLogsContainer } from '@/features/audit-logs/containers/AuditLogsContainer';
import { AdminUsersContainer } from '@/features/admin-users/containers/AdminUsersContainer';
import { IntegrationsContainer } from '@/features/integrations/containers/IntegrationsContainer';
import { IntegrationDetailContainer } from '@/features/integrations/containers/IntegrationDetailContainer';
import { SettingsContainer } from '@/features/settings/containers/SettingsContainer';
import { ConfigProfilesContainer } from '@/features/config-profiles/containers/ConfigProfilesContainer';
import { AlarmRulesContainer } from '@/features/alarm-rules/containers/AlarmRulesContainer';
import { OtaContainer } from '@/features/ota/containers/OtaContainer';
import { OtaDetailContainer } from '@/features/ota/containers/OtaDetailContainer';
import { SimulatorContainer } from '@/features/simulator/containers/SimulatorContainer';

// TODO: Gateway modülü aktif edilecek
// import { GatewaysContainer } from '@/features/gateways/containers/GatewaysContainer';
// import { GatewayDetailContainer } from '@/features/gateways/containers/GatewayDetailContainer';
import { ROUTES } from './paths';

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<AuthLayout title="Yönetici Girişi" />}>
        <Route path={ROUTES.login} element={<LoginContainer />} />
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
        <Route path={ROUTES.simulator} element={<SimulatorContainer />} />

        {/* TODO: Gateway modülü aktif edilecek */}
        {/* <Route path={ROUTES.gateways} element={<GatewaysContainer />} /> */}
        {/* <Route path={ROUTES.gatewayDetail} element={<GatewayDetailContainer />} /> */}
      </Route>

      <Route path="*" element={<Navigate to={ROUTES.home} replace />} />
    </Routes>
  );
}
