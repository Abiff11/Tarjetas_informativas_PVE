export const AUTH_STORAGE_KEY = 'pve.auth.session';

export const USER_ROLES = Object.freeze({
  OFICIAL: 'oficial',
  CONSULTA: 'consulta',
  SUPERVISION: 'supervision',
  DIRECTOR: 'director',
});

export const EXECUTIVE_DASHBOARD_ROLES = Object.freeze([
  USER_ROLES.DIRECTOR,
  USER_ROLES.SUPERVISION,
]);

export const TARJETAS_VIEW_ROLES = Object.freeze([
  USER_ROLES.OFICIAL,
  USER_ROLES.CONSULTA,
  ...EXECUTIVE_DASHBOARD_ROLES,
]);

export function resolveHomePath(role) {
  if (EXECUTIVE_DASHBOARD_ROLES.includes(role)) {
    return '/dashboard';
  }

  if (TARJETAS_VIEW_ROLES.includes(role)) {
    return '/novedades';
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
