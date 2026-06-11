import { Routes, Route, Navigate } from 'react-router-dom';
import { ProtectedRoute } from '@/components/common/ProtectedRoute';
import { AuthLayout } from '@/core/layouts/AuthLayout';
import { MainLayout } from '@/core/layouts/MainLayout';
import { LoginContainer } from '@/features/auth/containers/LoginContainer';
import { RegisterContainer } from '@/features/auth/containers/RegisterContainer';
import { FarmsContainer } from '@/features/farms/containers/FarmsContainer';
import { AnimalsContainer } from '@/features/animals/containers/AnimalsContainer';
import { DevicesContainer } from '@/features/devices/containers/DevicesContainer';
import { TelemetryContainer } from '@/features/telemetry/containers/TelemetryContainer';
import { DashboardContainer } from '@/features/dashboard/containers/DashboardContainer';
import { ROUTES } from './paths';

export function AppRoutes() {
  return (
    <Routes>
      {/* Auth */}
      <Route element={<AuthLayout title="Giriş Yap" />}>
        <Route path={ROUTES.login} element={<LoginContainer />} />
      </Route>
      <Route element={<AuthLayout title="Kayıt Ol" />}>
        <Route path={ROUTES.register} element={<RegisterContainer />} />
      </Route>

      {/* Dashboard */}
      <Route
        element={
          <ProtectedRoute>
            <MainLayout />
          </ProtectedRoute>
        }
      >
        <Route path={ROUTES.home} element={<DashboardContainer />} />
        <Route path={ROUTES.farms} element={<FarmsContainer />} />
        <Route path={ROUTES.animals} element={<AnimalsContainer />} />
        <Route path={ROUTES.devices} element={<DevicesContainer />} />
        <Route path={ROUTES.telemetry} element={<TelemetryContainer />} />
      </Route>

      <Route path="*" element={<Navigate to={ROUTES.home} replace />} />
    </Routes>
  );
}
