export const AUTH_STORAGE_KEY = 'pve.auth.session';

export const USER_ROLES = Object.freeze({
  OFICIAL: 'oficial',
  SUP_PERITOS: 'sup_peritos',
  SUPERVISION: 'supervision',
  DIRECTOR_GENERAL: 'director_general',
});

export const EXECUTIVE_DASHBOARD_ROLES = Object.freeze([
  USER_ROLES.SUPERVISION,
  USER_ROLES.DIRECTOR_GENERAL,
]);

export const TARJETAS_VIEW_ROLES = Object.freeze([
  USER_ROLES.OFICIAL,
  USER_ROLES.SUP_PERITOS,
  USER_ROLES.SUPERVISION,
]);

export const NUEVA_TARJETA_ROLES = Object.freeze([USER_ROLES.OFICIAL]);

export const MIS_TARJETAS_ROLES = Object.freeze([USER_ROLES.OFICIAL]);

export const TARJETAS_INFORMATIVAS_ROLES = Object.freeze([
  USER_ROLES.SUP_PERITOS,
  USER_ROLES.SUPERVISION,
]);

export const REPORTES_ROLES = Object.freeze([
  USER_ROLES.SUP_PERITOS,
  USER_ROLES.SUPERVISION,
]);

export const KPIS_ROLES = Object.freeze([
  USER_ROLES.SUPERVISION,
  USER_ROLES.DIRECTOR_GENERAL,
]);

const TARJETAS_PATH_META = Object.freeze({
  '/mis-tarjetas': Object.freeze({
    viewKey: 'mis_tarjetas',
    title: 'Mis tarjetas',
    context: 'propias',
  }),
  '/tarjetas-informativas': Object.freeze({
    viewKey: 'tarjetas_informativas',
    title: 'Tarjetas informativas',
    context: 'global',
  }),
  '/tarjetas/:tarjetaId': Object.freeze({
    viewKey: 'detalle_tarjeta',
    title: 'Detalle de tarjeta',
    context: 'detalle',
  }),
  '/nueva-tarjeta': Object.freeze({
    viewKey: 'nueva_tarjeta',
    title: 'Nueva tarjeta',
    context: 'captura',
  }),
});

export const NO_TARJETAS_FLOW_FALLBACK_PATH = '/sin-acceso';

export function resolveTarjetasMainPathByRole(role) {
  if (role === USER_ROLES.OFICIAL) {
    return '/mis-tarjetas';
  }

  if (role === USER_ROLES.SUP_PERITOS || role === USER_ROLES.SUPERVISION) {
    return '/tarjetas-informativas';
  }

  // Director general no tiene flujo normal de tarjetas en frontend.
  if (role === USER_ROLES.DIRECTOR_GENERAL) {
    return null;
  }

  return null;
}

export function resolveTarjetasViewMetaByPathname(pathname) {
  if (pathname === '/tarjetas/:tarjetaId' || pathname?.startsWith('/tarjetas/')) {
    return TARJETAS_PATH_META['/tarjetas/:tarjetaId'];
  }

  return TARJETAS_PATH_META[pathname] ?? null;
}

export function resolveTarjetasReturnFallbackPath(role) {
  return resolveTarjetasMainPathByRole(role) ?? NO_TARJETAS_FLOW_FALLBACK_PATH;
}

export function resolveHomePath(role) {
  if (role === USER_ROLES.DIRECTOR_GENERAL) {
    return '/kpis';
  }

  if (role === USER_ROLES.OFICIAL) {
    return '/mis-tarjetas';
  }

  if (role === USER_ROLES.SUP_PERITOS || role === USER_ROLES.SUPERVISION) {
    return '/tarjetas-informativas';
  }

  return '/sin-acceso';
}

/**
 * @typedef {Object} LoginRequest
 * @property {string} username
 * @property {string} password
 */

/**
 * @typedef {Object} AuthenticatedUser
 * @property {string} id
 * @property {string} grado
 * @property {string} nombre
 * @property {string} apellidoPaterno
 * @property {string} apellidoMaterno
 * @property {string} nombreCompleto
 * @property {string} username
 * @property {string} rol
 */

/**
 * @typedef {Object} LoginResponse
 * @property {string} accessToken
 * @property {AuthenticatedUser} user
 */

/**
 * @typedef {Object} AuthState
 * @property {boolean} isAuthenticated
 * @property {boolean} isBootstrapping
 * @property {string | null} token
 * @property {AuthenticatedUser | null} user
 * @property {string | null} role
 */
