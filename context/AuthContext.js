'use client';

import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { getCurrentUser } from '@/lib/api';

const AuthContext = createContext(null);

const TOKEN_COOKIE = 'token';

function getCookie(name) {
  if (typeof document === 'undefined') {
    return null;
  }

  const value = document.cookie
    .split('; ')
    .find((row) => row.startsWith(`${name}=`))
    ?.split('=')[1];

  return value ? decodeURIComponent(value) : null;
}

function setCookie(name, value) {
  const maxAge = 60 * 60 * 24 * 7;
  document.cookie = `${name}=${encodeURIComponent(
    value
  )}; path=/; max-age=${maxAge}; SameSite=Lax`;
}

function deleteCookie(name) {
  document.cookie = `${name}=; path=/; max-age=0; SameSite=Lax`;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [isAuthReady, setIsAuthReady] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function restoreSession() {
      const savedToken = getCookie(TOKEN_COOKIE);

      if (!savedToken) {
        setIsAuthReady(true);
        return;
      }

      try {
        const restoredUser = await getCurrentUser(savedToken);

        if (isMounted) {
          setToken(savedToken);
          setUser(restoredUser);
        }
      } catch {
        deleteCookie(TOKEN_COOKIE);
      } finally {
        if (isMounted) {
          setIsAuthReady(true);
        }
      }
    }

    restoreSession();

    return () => {
      isMounted = false;
    };
  }, []);

  function login(authToken, authUser) {
    setCookie(TOKEN_COOKIE, authToken);
    setToken(authToken);
    setUser(authUser);
  }

  function logout() {
    deleteCookie(TOKEN_COOKIE);
    setToken(null);
    setUser(null);
  }

  const value = useMemo(
    () => ({
      user,
      token,
      isAuthReady,
      login,
      logout,
    }),
    [user, token, isAuthReady]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }

  return context;
}
