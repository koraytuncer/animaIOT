import { Routes, Route, Navigate } from 'react-router-dom';
import { ProtectedRoute } from '@/components/common/ProtectedRoute';
import { AuthLayout } from '@/core/layouts/AuthLayout';
import { MainLayout } from '@/core/layouts/MainLayout';
import { LoginContainer } from '@/features/auth/containers/LoginContainer';
import { DashboardContainer } from '@/features/dashboard/containers/DashboardContainer';
import { FirmsContainer } from '@/features/firms/containers/FirmsContainer';
import { FirmDetailContainer } from '@/features/firms/containers/FirmDetailContainer';
import { DevicesContainer } from '@/features/devices/containers/DevicesContainer';
import { TicketsContainer } from '@/features/tickets/containers/TicketsContainer';
import { TicketDetailContainer } from '@/features/tickets/containers/TicketDetailContainer';
import { AccountContainer } from '@/features/account/containers/AccountContainer';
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
        <Route path={ROUTES.firms} element={<FirmsContainer />} />
        <Route path={ROUTES.firmDetail} element={<FirmDetailContainer />} />
        <Route path={ROUTES.devices} element={<DevicesContainer />} />
        <Route path={ROUTES.tickets} element={<TicketsContainer />} />
        <Route path={ROUTES.ticketDetail} element={<TicketDetailContainer />} />
        <Route path={ROUTES.account} element={<AccountContainer />} />
      </Route>

      <Route path="*" element={<Navigate to={ROUTES.home} replace />} />
    </Routes>
  );
}
