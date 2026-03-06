import { useEffect } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { Slot, useRouter, useSegments } from 'expo-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { StatusBar } from 'expo-status-bar';
import { PrivyProvider, usePrivy } from '@privy-io/expo';
import { TamaguiAppProvider } from '../providers/TamaguiProvider';
import { AuthProvider, useAuth } from '../providers/AuthProvider';
import { WalletProvider } from '../providers/WalletProvider';
import { RewardToast } from '../components/rewards/RewardToast';

const PRIVY_APP_ID = 'cmm9l0wlr02u30ckzzxa9sskg';
const PRIVY_CLIENT_ID = 'client-WY6WjKY4zKmJheZUKfG2zvftNJgw1uRgWGCQycEcCRREL';

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 30000, retry: 2 } },
});

function AuthGate({ children }: { children: React.ReactNode }) {
  const { isReady } = usePrivy();
  const { isAuthenticated, isLoading, needsOnboarding } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (!isReady || isLoading) return;
    const inAuth = segments[0] === '(auth)';
    const inOnboarding = segments[0] === '(onboarding)';

    if (!isAuthenticated && !inAuth) {
      router.replace('/(auth)/welcome');
    } else if (isAuthenticated && needsOnboarding && !inOnboarding) {
      router.replace('/(onboarding)/gender');
    } else if (isAuthenticated && !needsOnboarding && (inAuth || inOnboarding)) {
      router.replace('/(tabs)');
    }
  }, [isAuthenticated, isLoading, isReady, needsOnboarding, segments]);

  if (!isReady) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff' }}>
        <ActivityIndicator size="large" color="#000" />
      </View>
    );
  }

  return <>{children}</>;
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <PrivyProvider appId={PRIVY_APP_ID} clientId={PRIVY_CLIENT_ID}>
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
      </PrivyProvider>
    </GestureHandlerRootView>
  );
}
