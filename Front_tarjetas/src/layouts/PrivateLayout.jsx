import { useEffect, useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import {
  EXECUTIVE_DASHBOARD_ROLES,
  TARJETAS_VIEW_ROLES,
  USER_ROLES,
} from '../auth/auth.constants';
import { Header } from '../components/Header';
import { Sidebar } from '../components/Sidebar';

const DESKTOP_MEDIA_QUERY = '(min-width: 1025px)';

const navigationConfig = [
  {
    title: 'General',
    items: [
      {
        badge: 'Live',
        label: 'Novedades',
        roles: TARJETAS_VIEW_ROLES,
        to: '/novedades',
      },
      {
        badge: 'Exec',
        label: 'Dashboard',
        roles: EXECUTIVE_DASHBOARD_ROLES,
        to: '/dashboard',
      },
    ],
  },
  {
    title: 'Operacion',
    items: [
      {
        badge: 'Nueva',
        label: 'Nueva tarjeta',
        roles: [USER_ROLES.OFICIAL],
        to: '/nueva-tarjeta',
      },
    ],
  },
];

const routeMeta = {
  '/nueva-tarjeta': {
    eyebrow: 'Captura',
    focusLabel: 'Nueva tarjeta',
    focusValue: 'Crear',
    title: 'Nueva tarjeta informativa',
  },
  '/dashboard': {
    eyebrow: 'Comando y direccion',
    focusLabel: 'Vista',
    focusValue: 'Ejecutiva',
    title: 'Dashboard ejecutivo',
  },
  '/novedades': {
    eyebrow: 'Consulta operativa',
    focusLabel: 'Vista',
    focusValue: 'Tiempo real',
    title: 'Novedades',
  },
  '/sin-acceso': {
    eyebrow: 'Control de acceso',
    focusLabel: 'Estado',
    focusValue: 'Restringido',
    title: 'Sin acceso',
  },
  '/tarjetas/:tarjetaId': {
    eyebrow: 'Consulta detallada',
    focusLabel: 'Vista',
    focusValue: 'Detalle',
    title: 'Detalle de tarjeta informativa',
  },
};

function buildInitials(fullName) {
  if (!fullName) {
    return 'NA';
  }

  return fullName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((namePart) => namePart[0]?.toUpperCase() ?? '')
    .join('');
}

function buildAuthenticatedUserFullName(user) {
  const fullName = [
    user?.nombre?.trim(),
    user?.apellidoPaterno?.trim(),
    user?.apellidoMaterno?.trim(),
  ]
    .filter(Boolean)
    .join(' ');

  return fullName || user?.nombreCompleto || 'Usuario sin nombre';
}

function formatGradeLabel(grado) {
  return grado?.trim() || 'Grado no definido';
}

function buildNavigationSections(role) {
  return navigationConfig
    .map((section) => ({
      ...section,
      items: section.items.filter((item) => {
        if (!item.roles?.length) {
          return true;
        }

        return item.roles.includes(role);
      }),
    }))
    .filter((section) => section.items.length > 0);
}

function formatRoleLabel(role) {
  return role ? role.toUpperCase() : 'SIN ROL';
}

function resolveRouteMeta(pathname) {
  if (pathname.startsWith('/tarjetas/')) {
    return routeMeta['/tarjetas/:tarjetaId'];
  }

  return routeMeta[pathname] ?? routeMeta['/dashboard'];
}

export function PrivateLayout() {
  const [isDesktopViewport, setIsDesktopViewport] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia(DESKTOP_MEDIA_QUERY).matches
      : false,
  );
  const [isDesktopSidebarVisible, setIsDesktopSidebarVisible] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { logout, user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const currentRouteMeta = resolveRouteMeta(location.pathname);
  const authenticatedUserFullName = buildAuthenticatedUserFullName(user);
  const userProfile = {
    gradeLabel: formatGradeLabel(user?.grado),
    initials: buildInitials(authenticatedUserFullName),
    name: authenticatedUserFullName,
    roleLabel: formatRoleLabel(user?.rol),
    username: user?.username ?? 'sin-usuario',
  };
  const navigationSections = buildNavigationSections(user?.rol);

  useEffect(() => {
    if (typeof window === 'undefined') {
      return undefined;
    }

    const mediaQuery = window.matchMedia(DESKTOP_MEDIA_QUERY);

    function handleViewportChange(event) {
      setIsDesktopViewport(event.matches);
      setIsDesktopSidebarVisible(true);
      setIsSidebarOpen(false);
    }

    setIsDesktopViewport(mediaQuery.matches);
    mediaQuery.addEventListener('change', handleViewportChange);

    return () => {
      mediaQuery.removeEventListener('change', handleViewportChange);
    };
  }, []);

  function handleLogout() {
    logout();
    navigate('/login', { replace: true });
  }

  function handleSidebarToggle() {
    if (isDesktopViewport) {
      setIsDesktopSidebarVisible((currentValue) => !currentValue);
      return;
    }

    setIsSidebarOpen((currentValue) => !currentValue);
  }

  return (
    <div className="private-layout">
      <Sidebar
        isDesktopViewport={isDesktopViewport}
        isDesktopVisible={isDesktopSidebarVisible}
        isOpen={isSidebarOpen}
        navigationSections={navigationSections}
        onClose={() => setIsSidebarOpen(false)}
        onDesktopHide={() => setIsDesktopSidebarVisible(false)}
        onDesktopReveal={() => setIsDesktopSidebarVisible(true)}
        onLogout={handleLogout}
        userProfile={userProfile}
      />

      <div
        className={`private-layout__main ${
          isDesktopViewport && !isDesktopSidebarVisible
            ? 'private-layout__main--sidebar-hidden'
            : ''
        }`}
      >
        <Header
          eyebrow={currentRouteMeta.eyebrow}
          focusLabel={currentRouteMeta.focusLabel}
          focusValue={
            currentRouteMeta.focusValue ?? formatRoleLabel(user?.rol)
          }
          onToggleSidebar={handleSidebarToggle}
          title={currentRouteMeta.title}
          userProfile={userProfile}
        />

        <main className="private-layout__content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
