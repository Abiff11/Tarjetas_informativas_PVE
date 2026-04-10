export const AUTH_STORAGE_KEY = 'pve.auth.session';

export const USER_ROLES = Object.freeze({
  OFICIAL: 'oficial',
  CONSULTA: 'consulta',
});

/**
 * @typedef {Object} LoginRequest
 * @property {string} username
 * @property {string} password
 */

/**
 * @typedef {Object} AuthenticatedUser
 * @property {string} id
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
