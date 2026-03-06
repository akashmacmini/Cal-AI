import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import * as SecureStore from 'expo-secure-store';
import { usePrivy } from '@privy-io/expo';
import { api } from '../services/api';

interface AuthState {
  isAuthenticated: boolean;
  isLoading: boolean;
  user: any | null;
  needsOnboarding: boolean;
}

interface AuthContextType extends AuthState {
  login: (privyToken: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { isReady, user: privyUser, logout: privyLogout, getAccessToken } = usePrivy();

  const [state, setState] = useState<AuthState>({
    isAuthenticated: false,
    isLoading: true,
    user: null,
    needsOnboarding: false,
  });

  useEffect(() => {
    if (isReady) {
      checkAuth();
    }
  }, [isReady]);

  async function checkAuth() {
    try {
      const token = await SecureStore.getItemAsync('auth_token');

      if (token && privyUser) {
        api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        try {
          const res = await api.get('/auth/me');
          setState({
            isAuthenticated: true,
            isLoading: false,
            user: res.data.data,
            needsOnboarding: !res.data.data.onboardingComplete,
          });
          return;
        } catch {
          // Token expired, try re-auth with Privy
        }
      }

      if (privyUser) {
        try {
          const privyToken = await getAccessToken();
          if (privyToken) {
            const res = await api.post('/auth/login', { privyToken });
            const { token: newToken, refreshToken, user, needsOnboarding } = res.data.data;
            await SecureStore.setItemAsync('auth_token', newToken);
            await SecureStore.setItemAsync('refresh_token', refreshToken);
            api.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
            setState({ isAuthenticated: true, isLoading: false, user, needsOnboarding });
            return;
          }
        } catch {
          // Backend auth failed
        }
      }

      setState((s) => ({ ...s, isLoading: false }));
    } catch {
      await SecureStore.deleteItemAsync('auth_token');
      await SecureStore.deleteItemAsync('refresh_token');
      setState({ isAuthenticated: false, isLoading: false, user: null, needsOnboarding: false });
    }
  }

  const login = useCallback(async (privyToken: string) => {
    const res = await api.post('/auth/login', { privyToken });
    const { token, refreshToken, user, needsOnboarding } = res.data.data;

    await SecureStore.setItemAsync('auth_token', token);
    await SecureStore.setItemAsync('refresh_token', refreshToken);
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;

    setState({ isAuthenticated: true, isLoading: false, user, needsOnboarding });
  }, []);

  const logout = useCallback(async () => {
    await SecureStore.deleteItemAsync('auth_token');
    await SecureStore.deleteItemAsync('refresh_token');
    delete api.defaults.headers.common['Authorization'];
    try { await privyLogout(); } catch {}
    setState({ isAuthenticated: false, isLoading: false, user: null, needsOnboarding: false });
  }, [privyLogout]);

  const refreshUser = useCallback(async () => {
    const res = await api.get('/auth/me');
    setState((s) => ({
      ...s,
      user: res.data.data,
      needsOnboarding: !res.data.data.onboardingComplete,
    }));
  }, []);

  return (
    <AuthContext.Provider value={{ ...state, login, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
