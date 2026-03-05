import { useEffect } from 'react';
import { Slot, useRouter, useSegments } from 'expo-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { StatusBar } from 'expo-status-bar';
import { TamaguiAppProvider } from '../providers/TamaguiProvider';
import { AuthProvider, useAuth } from '../providers/AuthProvider';
import { WalletProvider } from '../providers/WalletProvider';
import { RewardToast } from '../components/rewards/RewardToast';

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 30000, retry: 2 } },
});

function AuthGate({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading, needsOnboarding } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return;
    const inAuth = segments[0] === '(auth)';
    const inOnboarding = segments[0] === '(onboarding)';

    if (!isAuthenticated && !inAuth) {
      router.replace('/(auth)/welcome');
    } else if (isAuthenticated && needsOnboarding && !inOnboarding) {
      router.replace('/(onboarding)/gender');
    } else if (isAuthenticated && !needsOnboarding && (inAuth || inOnboarding)) {
      router.replace('/(tabs)');
    }
  }, [isAuthenticated, isLoading, needsOnboarding, segments]);

  return <>{children}</>;
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <TamaguiAppProvider>
        <QueryClientProvider client={queryClient}>
          <AuthProvider>
            <WalletProvider>
              <StatusBar style="dark" />
              <AuthGate>
                <Slot />
              </AuthGate>
              <RewardToast />
            </WalletProvider>
          </AuthProvider>
        </QueryClientProvider>
      </TamaguiAppProvider>
    </GestureHandlerRootView>
  );
}
