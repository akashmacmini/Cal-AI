import React, { createContext, useContext } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '../services/api';
import { useAuth } from './AuthProvider';

interface WalletContextType {
  balance: { strk: number; usd: number } | null;
  address: string | null;
  isLoading: boolean;
  refetch: () => void;
}

const WalletContext = createContext<WalletContextType>({
  balance: null,
  address: null,
  isLoading: false,
  refetch: () => {},
});

export function WalletProvider({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth();

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['wallet-balance'],
    queryFn: async () => {
      const res = await api.get('/wallet/balance');
      return res.data.data;
    },
    enabled: isAuthenticated,
    refetchInterval: 30000,
  });

  return (
    <WalletContext.Provider
      value={{
        balance: data ? { strk: data.strk, usd: data.usd } : null,
        address: data?.address || null,
        isLoading,
        refetch,
      }}
    >
      {children}
    </WalletContext.Provider>
  );
}

export function useWallet() {
  return useContext(WalletContext);
}
