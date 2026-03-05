import { View, Text, StyleSheet, Pressable, SafeAreaView, Alert } from 'react-native';
import { useAuth } from '../../providers/AuthProvider';
import { colors, spacing } from '../../constants/theme';

export default function SignInScreen() {
  const { login } = useAuth();

  async function handleLogin(provider: string) {
    try {
      // In production, this would go through Privy SDK
      // For now, mock with provider as token
      await login(`mock_${provider}_${Date.now()}`);
    } catch (e: any) {
      Alert.alert('Error', e.message || 'Login failed');
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Sign in to Cal AI</Text>

        <View style={styles.buttons}>
          <Pressable style={styles.appleButton} onPress={() => handleLogin('apple')}>
            <Text style={styles.appleButtonText}>Continue with Apple</Text>
          </Pressable>
          <Pressable style={styles.googleButton} onPress={() => handleLogin('google')}>
            <Text style={styles.googleButtonText}>Continue with Google</Text>
          </Pressable>
          <Pressable style={styles.emailButton} onPress={() => handleLogin('email')}>
            <Text style={styles.emailButtonText}>Continue with Email</Text>
          </Pressable>
        </View>

        <Text style={styles.terms}>
          By continuing, you agree to our Terms of Service and Privacy Policy
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { flex: 1, justifyContent: 'flex-end', paddingHorizontal: spacing.lg, paddingBottom: spacing.xxl },
  title: { fontSize: 28, fontWeight: '700', color: colors.primary, textAlign: 'center', marginBottom: spacing.xl },
  buttons: { gap: spacing.sm },
  appleButton: { backgroundColor: '#000', paddingVertical: 16, borderRadius: 12, alignItems: 'center' },
  appleButtonText: { color: '#fff', fontSize: 17, fontWeight: '600' },
  googleButton: { backgroundColor: '#fff', paddingVertical: 16, borderRadius: 12, alignItems: 'center', borderWidth: 1, borderColor: colors.border },
  googleButtonText: { color: '#000', fontSize: 17, fontWeight: '600' },
  emailButton: { backgroundColor: '#fff', paddingVertical: 16, borderRadius: 12, alignItems: 'center', borderWidth: 1, borderColor: colors.border },
  emailButtonText: { color: '#000', fontSize: 17, fontWeight: '600' },
  terms: { fontSize: 12, color: colors.textMuted, textAlign: 'center', marginTop: spacing.lg },
});
