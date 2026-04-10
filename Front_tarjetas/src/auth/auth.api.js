import { apiRequest } from '../lib/apiClient';

export function loginRequest(credentials) {
  return apiRequest('/auth/login', {
    method: 'POST',
    requiresAuth: false,
    body: credentials,
  });
}

export function fetchAuthenticatedUser() {
  return apiRequest('/auth/me');
}
