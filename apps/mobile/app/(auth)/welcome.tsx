import { View, Text, StyleSheet, Pressable, SafeAreaView } from 'react-native';
import { useRouter } from 'expo-router';
import { colors, spacing } from '../../constants/theme';

export default function WelcomeScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.heroSection}>
          <Text style={styles.logo}>Cal AI</Text>
          <Text style={styles.tagline}>Track calories with AI{'\n'}Earn crypto rewards</Text>
          <Text style={styles.subtitle}>
            Snap a photo, get instant calorie data, and earn STRK tokens for every meal you log.
          </Text>
        </View>

        <View style={styles.buttonSection}>
          <Pressable style={styles.primaryButton} onPress={() => router.push('/(auth)/sign-in')}>
            <Text style={styles.primaryButtonText}>Get Started</Text>
          </Pressable>
          <Pressable style={styles.secondaryButton} onPress={() => router.push('/(auth)/sign-in')}>
            <Text style={styles.secondaryButtonText}>I already have an account</Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { flex: 1, justifyContent: 'space-between', paddingHorizontal: spacing.lg, paddingBottom: spacing.xl },
  heroSection: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  logo: { fontSize: 48, fontWeight: '800', color: colors.primary, marginBottom: spacing.md },
  tagline: { fontSize: 24, fontWeight: '700', color: colors.primary, textAlign: 'center', marginBottom: spacing.md },
  subtitle: { fontSize: 16, color: colors.textSecondary, textAlign: 'center', lineHeight: 24, paddingHorizontal: spacing.lg },
  buttonSection: { gap: spacing.sm },
  primaryButton: { backgroundColor: colors.primary, paddingVertical: 16, borderRadius: 12, alignItems: 'center' },
  primaryButtonText: { color: '#FFFFFF', fontSize: 18, fontWeight: '700' },
  secondaryButton: { paddingVertical: 16, borderRadius: 12, alignItems: 'center', borderWidth: 1, borderColor: colors.border },
  secondaryButtonText: { color: colors.primary, fontSize: 18, fontWeight: '600' },
});
