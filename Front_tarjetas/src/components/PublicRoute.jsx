import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

export function PublicRoute() {
  const { isAuthenticated, isBootstrapping } = useAuth();
  const location = useLocation();

  if (isBootstrapping) {
    return (
      <div className="app-splash">
        <div className="app-splash__card">Preparando acceso...</div>
      </div>
    );
  }

  if (isAuthenticated) {
    return (
      <Navigate
        replace
        to={location.state?.from?.pathname ?? '/dashboard'}
      />
    );
  }

  return <Outlet />;
}
