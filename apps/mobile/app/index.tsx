import { Redirect } from 'expo-router';
import { useAuth } from '../providers/AuthProvider';
import { View, ActivityIndicator } from 'react-native';

export default function Index() {
  const { isAuthenticated, isLoading, needsOnboarding } = useAuth();

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff' }}>
        <ActivityIndicator size="large" color="#000" />
      </View>
    );
  }

  if (!isAuthenticated) return <Redirect href="/(auth)/welcome" />;
  if (needsOnboarding) return <Redirect href="/(onboarding)/gender" />;
  return <Redirect href="/(tabs)" />;
}
