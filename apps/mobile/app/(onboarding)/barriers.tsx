import { View, Text, StyleSheet, Pressable, SafeAreaView } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuthStore } from '../../store/auth';
import { colors, spacing } from '../../constants/theme';

const OPTIONS = [
  'Lack of time', 'Stress eating', 'Sweet tooth', 'Social eating',
  'Portion control', 'Late night snacking', 'Motivation', 'None',
];

export default function BarriersScreen() {
  const router = useRouter();
  const { onboardingData, setOnboardingField } = useAuthStore();
  const selected: string[] = onboardingData.barriers || [];

  function toggleBarrier(barrier: string) {
    if (selected.includes(barrier)) {
      setOnboardingField('barriers', selected.filter((b: string) => b !== barrier));
    } else {
      setOnboardingField('barriers', [...selected, barrier]);
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.step}>9 of 11</Text>
        <Text style={styles.title}>What are your biggest barriers?</Text>
        <Text style={styles.subtitle}>Select all that apply</Text>
        <View style={styles.options}>
          {OPTIONS.map((opt) => (
            <Pressable
              key={opt}
              style={[styles.option, selected.includes(opt) && styles.optionSelected]}
              onPress={() => toggleBarrier(opt)}
            >
              <Text style={[styles.optionText, selected.includes(opt) && styles.optionTextSelected]}>
                {opt}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>
      <Pressable
        style={styles.nextButton}
        onPress={() => router.push('/(onboarding)/projection')}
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
  title: { fontSize: 28, fontWeight: '700', color: colors.primary, marginBottom: spacing.sm },
  subtitle: { fontSize: 16, color: colors.textSecondary, marginBottom: spacing.xl },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  option: { paddingVertical: 12, paddingHorizontal: spacing.md, borderRadius: 20, borderWidth: 1, borderColor: colors.border },
  optionSelected: { backgroundColor: colors.primary, borderColor: colors.primary },
  optionText: { fontSize: 15, fontWeight: '600', color: colors.primary },
  optionTextSelected: { color: '#FFFFFF' },
  nextButton: { backgroundColor: colors.primary, marginHorizontal: spacing.lg, marginBottom: spacing.xl, paddingVertical: 16, borderRadius: 12, alignItems: 'center' },
  nextButtonText: { color: '#FFFFFF', fontSize: 18, fontWeight: '700' },
});
