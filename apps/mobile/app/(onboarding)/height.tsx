import { View, Text, StyleSheet, Pressable, SafeAreaView, TextInput } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuthStore } from '../../store/auth';
import { colors, spacing } from '../../constants/theme';

export default function HeightScreen() {
  const router = useRouter();
  const { onboardingData, setOnboardingField } = useAuthStore();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.step}>5 of 11</Text>
        <Text style={styles.title}>What's your height?</Text>
        <View style={styles.inputRow}>
          <TextInput
            style={styles.input}
            keyboardType="numeric"
            placeholder="170"
            placeholderTextColor={colors.textMuted}
            value={onboardingData.heightCm?.toString() || ''}
            onChangeText={(v) => setOnboardingField('heightCm', parseFloat(v) || undefined)}
            maxLength={3}
          />
          <Text style={styles.unit}>cm</Text>
        </View>
      </View>
      <Pressable
        style={[styles.nextButton, !onboardingData.heightCm && styles.nextButtonDisabled]}
        disabled={!onboardingData.heightCm}
        onPress={() => router.push('/(onboarding)/weight')}
      >
        <Text style={styles.nextButtonText}>Continue</Text>
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { flex: 1, paddingHorizontal: spacing.lg, paddingTop: spacing.xl },
  step: { fontSize: 14, color: colors.textMuted, marginBottom: spacing.sm },
  title: { fontSize: 28, fontWeight: '700', color: colors.primary, marginBottom: spacing.xl },
  inputRow: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center', gap: spacing.sm },
  input: { fontSize: 48, fontWeight: '700', color: colors.primary, textAlign: 'center', borderBottomWidth: 2, borderBottomColor: colors.border, paddingBottom: spacing.md, minWidth: 120 },
  unit: { fontSize: 24, color: colors.textSecondary, paddingBottom: spacing.md + 4 },
  nextButton: { backgroundColor: colors.primary, marginHorizontal: spacing.lg, marginBottom: spacing.xl, paddingVertical: 16, borderRadius: 12, alignItems: 'center' },
  nextButtonDisabled: { opacity: 0.3 },
  nextButtonText: { color: '#FFFFFF', fontSize: 18, fontWeight: '700' },
});
