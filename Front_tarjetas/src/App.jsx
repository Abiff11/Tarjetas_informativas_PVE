import { Navigate, Route, Routes } from 'react-router-dom';
import { USER_ROLES } from './auth/auth.constants';
import { ProtectedRoute } from './components/ProtectedRoute';
import { PublicRoute } from './components/PublicRoute';
import { PrivateLayout } from './layouts/PrivateLayout';
import { DashboardPage } from './pages/DashboardPage';
import { LoginPage } from './pages/LoginPage';
import { NuevaTarjetaPage } from './pages/NuevaTarjetaPage';

export default function App() {
  return (
    <Routes>
      <Route element={<PublicRoute />}>
        <Route path="/login" element={<LoginPage />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<PrivateLayout />}>
          <Route index element={<Navigate replace to="/dashboard" />} />
          <Route path="/dashboard" element={<DashboardPage />} />

          <Route element={<ProtectedRoute allowedRoles={[USER_ROLES.OFICIAL]} />}>
            <Route path="/nueva-tarjeta" element={<NuevaTarjetaPage />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<Navigate replace to="/dashboard" />} />
    </Routes>
  );
}
