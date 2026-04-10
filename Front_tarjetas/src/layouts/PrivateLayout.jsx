import { useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { USER_ROLES } from '../auth/auth.constants';
import { Header } from '../components/Header';
import { Sidebar } from '../components/Sidebar';

const navigationConfig = [
  {
    title: 'General',
    items: [
      {
        badge: 'Inicio',
        label: 'Dashboard',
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
    eyebrow: 'Monitoreo en tiempo real',
    focusLabel: 'Rol activo',
    title: 'Panel de tarjetas informativas',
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

export function PrivateLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { logout, user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const currentRouteMeta = routeMeta[location.pathname] ?? routeMeta['/dashboard'];
  const userProfile = {
    initials: buildInitials(user?.nombreCompleto),
    name: user?.nombreCompleto ?? 'Usuario sin nombre',
    roleLabel: formatRoleLabel(user?.rol),
    username: user?.username ?? 'sin-usuario',
  };
  const navigationSections = buildNavigationSections(user?.rol);

  function handleLogout() {
    logout();
    navigate('/login', { replace: true });
  }

  return (
    <div className="private-layout">
      <Sidebar
        isOpen={isSidebarOpen}
        navigationSections={navigationSections}
        onClose={() => setIsSidebarOpen(false)}
        onLogout={handleLogout}
        userProfile={userProfile}
      />

      <div className="private-layout__main">
        <Header
          eyebrow={currentRouteMeta.eyebrow}
          focusLabel={currentRouteMeta.focusLabel}
          focusValue={
            currentRouteMeta.focusValue ?? formatRoleLabel(user?.rol)
          }
          onToggleSidebar={() =>
            setIsSidebarOpen((currentValue) => !currentValue)
          }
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
