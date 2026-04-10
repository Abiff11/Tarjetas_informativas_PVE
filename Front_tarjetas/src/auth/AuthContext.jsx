import { createContext, useContext, useEffect, useState } from 'react';
import { fetchAuthenticatedUser, loginRequest } from './auth.api';
import {
  clearStoredAuthSession,
  persistAuthSession,
  readStoredAuthSession,
} from './auth.storage';
import {
  registerUnauthorizedHandler,
  setAuthToken,
} from '../lib/apiClient';

const AuthContext = createContext(null);

const unauthenticatedState = {
  isAuthenticated: false,
  isBootstrapping: false,
  role: null,
  token: null,
  user: null,
};

export function AuthProvider({ children }) {
  const [authState, setAuthState] = useState({
    ...unauthenticatedState,
    isBootstrapping: true,
  });

  function clearSession() {
    clearStoredAuthSession();
    setAuthToken(null);
    setAuthState({ ...unauthenticatedState });
  }

  async function login(credentials) {
    const loginResponse = await loginRequest(credentials);

    persistAuthSession({
      token: loginResponse.accessToken,
      user: loginResponse.user,
    });

    setAuthToken(loginResponse.accessToken);
    setAuthState({
      isAuthenticated: true,
      isBootstrapping: false,
      role: loginResponse.user.rol,
      token: loginResponse.accessToken,
      user: loginResponse.user,
    });

    return loginResponse.user;
  }

  function logout() {
    clearSession();
  }

  useEffect(() => {
    registerUnauthorizedHandler(() => {
      clearSession();
    });

    return () => {
      registerUnauthorizedHandler(null);
    };
  }, []);

  useEffect(() => {
    let isMounted = true;

    async function restoreSession() {
      const storedSession = readStoredAuthSession();

      if (!storedSession) {
        if (isMounted) {
          setAuthState({ ...unauthenticatedState });
        }

        return;
      }

      setAuthToken(storedSession.token);

      try {
        const authenticatedUser = await fetchAuthenticatedUser();

        if (!isMounted) {
          return;
        }

        persistAuthSession({
          token: storedSession.token,
          user: authenticatedUser,
        });

        setAuthState({
          isAuthenticated: true,
          isBootstrapping: false,
          role: authenticatedUser.rol,
          token: storedSession.token,
          user: authenticatedUser,
        });
      } catch (error) {
        if (isMounted) {
          clearSession();
        }
      }
    }

    restoreSession();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <AuthContext.Provider
      value={{
        ...authState,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const authContext = useContext(AuthContext);

  if (!authContext) {
    throw new Error('useAuth must be used inside AuthProvider.');
  }

  return authContext;
}
