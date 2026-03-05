import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import * as SecureStore from 'expo-secure-store';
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
  const [state, setState] = useState<AuthState>({
    isAuthenticated: false,
    isLoading: true,
    user: null,
    needsOnboarding: false,
  });

  useEffect(() => {
    checkAuth();
  }, []);

  async function checkAuth() {
    try {
      const token = await SecureStore.getItemAsync('auth_token');
      if (token) {
        api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        const res = await api.get('/auth/me');
        setState({
          isAuthenticated: true,
          isLoading: false,
          user: res.data.data,
          needsOnboarding: !res.data.data.onboardingComplete,
        });
      } else {
        setState((s) => ({ ...s, isLoading: false }));
      }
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

    setState({
      isAuthenticated: true,
      isLoading: false,
      user,
      needsOnboarding,
    });
  }, []);

  const logout = useCallback(async () => {
    await SecureStore.deleteItemAsync('auth_token');
    await SecureStore.deleteItemAsync('refresh_token');
    delete api.defaults.headers.common['Authorization'];
    setState({ isAuthenticated: false, isLoading: false, user: null, needsOnboarding: false });
  }, []);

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
