import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { resolveHomePath } from '../auth/auth.constants';

export function PublicRoute() {
  const { isAuthenticated, isBootstrapping, user } = useAuth();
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
        to={location.state?.from?.pathname ?? resolveHomePath(user?.rol)}
      />
    );
  }

  return <Outlet />;
}
