import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { resolveHomePath } from '../auth/auth.constants';

export function ProtectedRoute({ allowedRoles, redirectTo }) {
  const { isAuthenticated, isBootstrapping, user } = useAuth();
  const location = useLocation();

  if (isBootstrapping) {
    return (
      <div className="app-splash">
        <div className="app-splash__card">Validando sesion...</div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate replace state={{ from: location }} to="/login" />;
  }

  if (allowedRoles?.length && !allowedRoles.includes(user?.rol)) {
    return (
      <Navigate
        replace
        to={redirectTo ?? resolveHomePath(user?.rol)}
      />
    );
  }

  return <Outlet />;
}
