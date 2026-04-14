import { Navigate, Route, Routes } from 'react-router-dom';
import {
  KPIS_ROLES,
  MIS_TARJETAS_ROLES,
  NUEVA_TARJETA_ROLES,
  REPORTES_ROLES,
  TARJETAS_INFORMATIVAS_ROLES,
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
import { ReportesPage } from './pages/ReportesPage';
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
            element={<ProtectedRoute allowedRoles={MIS_TARJETAS_ROLES} />}
          >
            <Route path="/mis-tarjetas" element={<NovedadesPage />} />
          </Route>

          <Route
            element={<ProtectedRoute allowedRoles={TARJETAS_INFORMATIVAS_ROLES} />}
          >
            <Route
              path="/tarjetas-informativas"
              element={<NovedadesPage />}
            />
          </Route>

          <Route
            element={
              <ProtectedRoute
                allowedRoles={[...MIS_TARJETAS_ROLES, ...TARJETAS_INFORMATIVAS_ROLES]}
              />
            }
          >
            <Route path="/tarjetas/:tarjetaId" element={<TarjetaDetailPage />} />
          </Route>

          <Route element={<ProtectedRoute allowedRoles={NUEVA_TARJETA_ROLES} />}>
            <Route path="/nueva-tarjeta" element={<NuevaTarjetaPage />} />
            <Route
              path="/tarjetas/:tarjetaId/completar"
              element={<NuevaTarjetaPage />}
            />
          </Route>

          <Route element={<ProtectedRoute allowedRoles={REPORTES_ROLES} />}>
            <Route path="/reportes" element={<ReportesPage />} />
          </Route>

          <Route element={<ProtectedRoute allowedRoles={KPIS_ROLES} />}>
            <Route path="/kpis" element={<DashboardPage />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<RoleHomeRedirect />} />
    </Routes>
  );
}
