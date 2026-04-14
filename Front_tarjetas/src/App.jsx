import { Navigate, Route, Routes } from 'react-router-dom';
import {
  EXECUTIVE_DASHBOARD_ROLES,
  TARJETAS_VIEW_ROLES,
  USER_ROLES,
  resolveHomePath,
} from './auth/auth.constants';
import { useAuth } from './auth/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { PublicRoute } from './components/PublicRoute';
import { PrivateLayout } from './layouts/PrivateLayout';
import { DashboardPage } from './pages/DashboardPage';
import { LoginPage } from './pages/LoginPage';
import { NoAccessPage } from './pages/NoAccessPage';
import { NovedadesPage } from './pages/NovedadesPage';
import { NuevaTarjetaPage } from './pages/NuevaTarjetaPage';
import { TarjetaDetailPage } from './pages/TarjetaDetailPage';

function RoleHomeRedirect() {
  const { user } = useAuth();

  if (!user) {
    return <Navigate replace to="/login" />;
  }

  return <Navigate replace to={resolveHomePath(user.rol)} />;
}

export default function App() {
  return (
    <Routes>
      <Route element={<PublicRoute />}>
        <Route path="/login" element={<LoginPage />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<PrivateLayout />}>
          <Route index element={<RoleHomeRedirect />} />
          <Route path="/sin-acceso" element={<NoAccessPage />} />

          <Route
            element={<ProtectedRoute allowedRoles={TARJETAS_VIEW_ROLES} />}
          >
            <Route path="/novedades" element={<NovedadesPage />} />
            <Route path="/tarjetas/:tarjetaId" element={<TarjetaDetailPage />} />
          </Route>

          <Route
            element={
              <ProtectedRoute allowedRoles={EXECUTIVE_DASHBOARD_ROLES} />
            }
          >
            <Route path="/dashboard" element={<DashboardPage />} />
          </Route>

          <Route element={<ProtectedRoute allowedRoles={[USER_ROLES.OFICIAL]} />}>
            <Route path="/nueva-tarjeta" element={<NuevaTarjetaPage />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<RoleHomeRedirect />} />
    </Routes>
  );
}
