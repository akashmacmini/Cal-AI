import { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  SafeAreaView,
  Alert,
  TextInput,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Keyboard,
  TouchableWithoutFeedback,
} from 'react-native';
import { usePrivy, useLoginWithOAuth, useLoginWithEmail } from '@privy-io/expo';
import { useAuth } from '../../providers/AuthProvider';
import { colors, spacing } from '../../constants/theme';

type Screen = 'main' | 'email' | 'otp';

export default function SignInScreen() {
  const { login } = useAuth();
  const { getAccessToken, user: privyUser, logout: privyLogout } = usePrivy();
  const { login: oauthLogin, state: oauthState } = useLoginWithOAuth();
  const { sendCode, loginWithCode, state: emailState } = useLoginWithEmail();

  const [screen, setScreen] = useState<Screen>('main');
  const [email, setEmail] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [loading, setLoading] = useState(false);

  // If Privy already has a session (e.g. from a previous attempt),
  // complete the backend login automatically
  useEffect(() => {
    if (privyUser && !loading) {
      completeLogin().catch(() => {});
    }
  }, [privyUser]);

  async function completeLogin() {
    try {
      setLoading(true);
      const token = await getAccessToken();
      if (!token) throw new Error('Failed to get access token');
      await login(token);
    } catch (e: any) {
      // If backend login fails, log out of Privy so user can try again
      Alert.alert('Login Error', e.message || 'Failed to connect to server. Make sure the API is running.');
      try { await privyLogout(); } catch {}
    } finally {
      setLoading(false);
    }
  }

  async function handleOAuthLogin(provider: 'apple' | 'google') {
    try {
      setLoading(true);
      // If already logged into Privy, log out first to allow fresh login
      if (privyUser) {
        try { await privyLogout(); } catch {}
      }
      await oauthLogin({ provider });
      await completeLogin();
    } catch (e: any) {
      if (e?.message?.includes('cancel')) return;
      Alert.alert('Error', e.message || `${provider} login failed`);
    } finally {
      setLoading(false);
    }
  }

  async function handleSendCode() {
    if (!email.trim() || !email.includes('@')) {
      Alert.alert('Error', 'Please enter a valid email address');
      return;
    }
    try {
      setLoading(true);
      Keyboard.dismiss();
      // If already logged into Privy, log out first
      if (privyUser) {
        try { await privyLogout(); } catch {}
      }
      await sendCode({ email: email.trim() });
      setScreen('otp');
    } catch (e: any) {
      Alert.alert('Error', e.message || 'Failed to send code');
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyOtp() {
    if (!otpCode.trim() || otpCode.length < 6) {
      Alert.alert('Error', 'Please enter the 6-digit code');
      return;
    }
    try {
      setLoading(true);
      await loginWithCode({ code: otpCode.trim() });
      await completeLogin();
    } catch (e: any) {
      Alert.alert('Error', e.message || 'Invalid code');
    } finally {
      setLoading(false);
    }
  }

  // Show loading if Privy user exists and we're auto-completing login
  if (privyUser && loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={[styles.content, { justifyContent: 'center', alignItems: 'center' }]}>
          <ActivityIndicator size="large" color="#000" />
          <Text style={[styles.subtitle, { marginTop: 16 }]}>Connecting to Cal AI...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (screen === 'otp') {
    return (
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <SafeAreaView style={styles.container}>
          <KeyboardAvoidingView style={styles.content} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
            <View style={styles.formContainer}>
              <Text style={styles.title}>Check your email</Text>
              <Text style={styles.subtitle}>We sent a code to {email}</Text>
              <TextInput
                style={styles.otpInput}
                placeholder="000000"
                placeholderTextColor={colors.textMuted}
                value={otpCode}
                onChangeText={setOtpCode}
                keyboardType="number-pad"
                maxLength={6}
                autoFocus
                editable={!loading}
              />
              <Pressable
                style={[styles.primaryButton, (loading || otpCode.length < 6) && styles.buttonDisabled]}
                onPress={handleVerifyOtp}
                disabled={loading || otpCode.length < 6}
              >
                {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.primaryButtonText}>Verify</Text>}
              </Pressable>
              <Pressable style={styles.backButton} onPress={() => { setScreen('email'); setOtpCode(''); }} disabled={loading}>
                <Text style={styles.backButtonText}>Change email</Text>
              </Pressable>
            </View>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </TouchableWithoutFeedback>
    );
  }

  if (screen === 'email') {
    return (
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <SafeAreaView style={styles.container}>
          <KeyboardAvoidingView style={styles.content} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
            <View style={styles.formContainer}>
              <Text style={styles.title}>Enter your email</Text>
              <Text style={styles.subtitle}>We'll send you a verification code</Text>
              <TextInput
                style={styles.emailInput}
                placeholder="you@example.com"
                placeholderTextColor={colors.textMuted}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                autoFocus
                editable={!loading}
                returnKeyType="go"
                onSubmitEditing={handleSendCode}
              />
              <Pressable
                style={[styles.primaryButton, (loading || !email.trim()) && styles.buttonDisabled]}
                onPress={handleSendCode}
                disabled={loading || !email.trim()}
              >
                {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.primaryButtonText}>Send Code</Text>}
              </Pressable>
              <Pressable style={styles.backButton} onPress={() => { setScreen('main'); setEmail(''); }} disabled={loading}>
                <Text style={styles.backButtonText}>Back</Text>
              </Pressable>
            </View>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </TouchableWithoutFeedback>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Sign in to Cal AI</Text>
        <Text style={styles.subtitle}>Track calories with AI, earn STRK tokens</Text>

        <View style={styles.buttons}>
          <Pressable
            style={[styles.appleButton, loading && styles.buttonDisabled]}
            onPress={() => handleOAuthLogin('apple')}
            disabled={loading}
          >
            <Text style={styles.appleButtonText}>Continue with Apple</Text>
          </Pressable>

          <Pressable
            style={[styles.googleButton, loading && styles.buttonDisabled]}
            onPress={() => handleOAuthLogin('google')}
            disabled={loading}
          >
            <Text style={styles.googleButtonText}>Continue with Google</Text>
          </Pressable>

          <Pressable
            style={[styles.emailButton, loading && styles.buttonDisabled]}
            onPress={() => setScreen('email')}
            disabled={loading}
          >
            <Text style={styles.emailButtonText}>Continue with Email</Text>
          </Pressable>
        </View>

        <Text style={styles.terms}>By continuing, you agree to our Terms of Service and Privacy Policy</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { flex: 1, justifyContent: 'flex-end', paddingHorizontal: spacing.lg, paddingBottom: spacing.xxl },
  title: { fontSize: 28, fontWeight: '700', color: colors.primary, textAlign: 'center', marginBottom: spacing.sm },
  subtitle: { fontSize: 15, color: colors.textMuted, textAlign: 'center', marginBottom: spacing.xl },
  buttons: { gap: spacing.sm },
  appleButton: { backgroundColor: '#000', paddingVertical: 16, borderRadius: 12, alignItems: 'center' },
  appleButtonText: { color: '#fff', fontSize: 17, fontWeight: '600' },
  googleButton: { backgroundColor: '#fff', paddingVertical: 16, borderRadius: 12, alignItems: 'center', borderWidth: 1, borderColor: colors.border },
  googleButtonText: { color: '#000', fontSize: 17, fontWeight: '600' },
  emailButton: { backgroundColor: '#fff', paddingVertical: 16, borderRadius: 12, alignItems: 'center', borderWidth: 1, borderColor: colors.border },
  emailButtonText: { color: '#000', fontSize: 17, fontWeight: '600' },
  buttonDisabled: { opacity: 0.6 },
  terms: { fontSize: 12, color: colors.textMuted, textAlign: 'center', marginTop: spacing.lg },
  formContainer: { paddingBottom: spacing.xxl },
  emailInput: { backgroundColor: '#fff', borderWidth: 1, borderColor: colors.border, borderRadius: 12, paddingVertical: 16, paddingHorizontal: 16, fontSize: 17, color: '#000', marginBottom: spacing.md },
  otpInput: { backgroundColor: '#fff', borderWidth: 1, borderColor: colors.border, borderRadius: 12, paddingVertical: 16, paddingHorizontal: 16, fontSize: 24, color: '#000', textAlign: 'center', letterSpacing: 8, marginBottom: spacing.md },
  primaryButton: { backgroundColor: colors.primary, paddingVertical: 16, borderRadius: 12, alignItems: 'center' },
  primaryButtonText: { color: '#fff', fontSize: 17, fontWeight: '600' },
  backButton: { paddingVertical: 12, alignItems: 'center', marginTop: spacing.sm },
  backButtonText: { color: colors.textMuted, fontSize: 15 },
});
