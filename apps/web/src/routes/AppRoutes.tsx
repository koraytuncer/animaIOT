import { Routes, Route, Navigate } from 'react-router-dom';
import { ProtectedRoute } from '@/components/common/ProtectedRoute';
import { RequireFarm } from '@/components/common/RequireFarm';
import { AuthLayout } from '@/core/layouts/AuthLayout';
import { MainLayout } from '@/core/layouts/MainLayout';
import { LoginContainer } from '@/features/auth/containers/LoginContainer';
import { RegisterContainer } from '@/features/auth/containers/RegisterContainer';
import { OnboardingContainer } from '@/features/farms/containers/OnboardingContainer';
import { FarmsContainer } from '@/features/farms/containers/FarmsContainer';
import { AnimalsContainer } from '@/features/animals/containers/AnimalsContainer';
import { AnimalDetailContainer } from '@/features/animals/containers/AnimalDetailContainer';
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

      {/* Onboarding — çiftliği olmayan kullanıcılar buraya yönlendirilir */}
      <Route
        path={ROUTES.onboarding}
        element={
          <ProtectedRoute>
            <OnboardingContainer />
          </ProtectedRoute>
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
        <Route path={ROUTES.telemetry} element={<TelemetryContainer />} />
      </Route>

      <Route path="*" element={<Navigate to={ROUTES.home} replace />} />
    </Routes>
  );
}
