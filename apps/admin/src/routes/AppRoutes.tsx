import { Routes, Route, Navigate } from 'react-router-dom';
import { ProtectedRoute } from '@/components/common/ProtectedRoute';
import { AuthLayout } from '@/core/layouts/AuthLayout';
import { MainLayout } from '@/core/layouts/MainLayout';
import { LoginContainer } from '@/features/auth/containers/LoginContainer';
import { DashboardContainer } from '@/features/dashboard/containers/DashboardContainer';
import { UsersContainer } from '@/features/users/containers/UsersContainer';
import { ROUTES } from './paths';

export function AppRoutes() {
  return (
    <Routes>
      {/* Auth */}
      <Route element={<AuthLayout title="Yönetici Girişi" />}>
        <Route path={ROUTES.login} element={<LoginContainer />} />
      </Route>

      {/* Korumalı admin alanı */}
      <Route
        element={
          <ProtectedRoute>
            <MainLayout />
          </ProtectedRoute>
        }
      >
        <Route path={ROUTES.home} element={<DashboardContainer />} />
        <Route path={ROUTES.users} element={<UsersContainer />} />
      </Route>

      <Route path="*" element={<Navigate to={ROUTES.home} replace />} />
    </Routes>
  );
}
