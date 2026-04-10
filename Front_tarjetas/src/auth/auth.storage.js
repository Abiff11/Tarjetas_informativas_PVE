import { AUTH_STORAGE_KEY } from './auth.constants';

export function persistAuthSession(session) {
  window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session));
}

export function readStoredAuthSession() {
  const storedSession = window.localStorage.getItem(AUTH_STORAGE_KEY);

  if (!storedSession) {
    return null;
  }

  try {
    const parsedSession = JSON.parse(storedSession);

    if (
      typeof parsedSession?.token === 'string' &&
      typeof parsedSession?.user?.id === 'string'
    ) {
      return parsedSession;
    }
  } catch (error) {
    window.localStorage.removeItem(AUTH_STORAGE_KEY);
  }

  return null;
}

export function clearStoredAuthSession() {
  window.localStorage.removeItem(AUTH_STORAGE_KEY);
}
