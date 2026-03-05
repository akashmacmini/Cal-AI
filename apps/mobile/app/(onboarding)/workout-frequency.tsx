import { View, Text, StyleSheet, Pressable, SafeAreaView } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuthStore } from '../../store/auth';
import { colors, spacing } from '../../constants/theme';

const OPTIONS = [
  { label: 'Sedentary (office job)', value: 'sedentary' },
  { label: 'Lightly active (1-2x/week)', value: 'light' },
  { label: 'Moderately active (3-4x/week)', value: 'moderate' },
  { label: 'Active (5-6x/week)', value: 'active' },
  { label: 'Very active (daily)', value: 'very_active' },
];

export default function WorkoutFrequencyScreen() {
  const router = useRouter();
  const { onboardingData, setOnboardingField } = useAuthStore();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.step}>2 of 11</Text>
        <Text style={styles.title}>How often do you work out?</Text>
        <View style={styles.options}>
          {OPTIONS.map((opt) => (
            <Pressable
              key={opt.value}
              style={[styles.option, onboardingData.workoutFrequency === opt.value && styles.optionSelected]}
              onPress={() => setOnboardingField('workoutFrequency', opt.value)}
            >
              <Text style={[styles.optionText, onboardingData.workoutFrequency === opt.value && styles.optionTextSelected]}>
                {opt.label}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>
      <Pressable
        style={[styles.nextButton, !onboardingData.workoutFrequency && styles.nextButtonDisabled]}
        disabled={!onboardingData.workoutFrequency}
        onPress={() => router.push('/(onboarding)/discovery')}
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
