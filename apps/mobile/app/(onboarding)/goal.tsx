import { View, Text, StyleSheet, Pressable, SafeAreaView } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuthStore } from '../../store/auth';
import { colors, spacing } from '../../constants/theme';

const OPTIONS = [
  { label: 'Lose Weight', value: 'lose_weight' },
  { label: 'Maintain Weight', value: 'maintain' },
  { label: 'Gain Muscle', value: 'gain_muscle' },
];

export default function GoalScreen() {
  const router = useRouter();
  const { onboardingData, setOnboardingField } = useAuthStore();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.step}>7 of 11</Text>
        <Text style={styles.title}>What's your goal?</Text>
        <View style={styles.options}>
          {OPTIONS.map((opt) => (
            <Pressable
              key={opt.value}
              style={[styles.option, onboardingData.goal === opt.value && styles.optionSelected]}
              onPress={() => setOnboardingField('goal', opt.value)}
            >
              <Text style={[styles.optionText, onboardingData.goal === opt.value && styles.optionTextSelected]}>
                {opt.label}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>
      <Pressable
        style={[styles.nextButton, !onboardingData.goal && styles.nextButtonDisabled]}
        disabled={!onboardingData.goal}
        onPress={() => router.push('/(onboarding)/goal-speed')}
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
  options: { gap: spacing.sm },
  option: { paddingVertical: 16, paddingHorizontal: spacing.lg, borderRadius: 12, borderWidth: 1, borderColor: colors.border },
  optionSelected: { backgroundColor: colors.primary, borderColor: colors.primary },
  optionText: { fontSize: 17, fontWeight: '600', color: colors.primary },
  optionTextSelected: { color: '#FFFFFF' },
  nextButton: { backgroundColor: colors.primary, marginHorizontal: spacing.lg, marginBottom: spacing.xl, paddingVertical: 16, borderRadius: 12, alignItems: 'center' },
  nextButtonDisabled: { opacity: 0.3 },
  nextButtonText: { color: '#FFFFFF', fontSize: 18, fontWeight: '700' },
});
