import { View, Text, StyleSheet, Pressable, SafeAreaView } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuthStore } from '../../store/auth';
import { colors, spacing } from '../../constants/theme';

export default function ProjectionScreen() {
  const router = useRouter();
  const { onboardingData } = useAuthStore();
  const currentWeight = onboardingData.weightKg || 70;
  const goalText = onboardingData.goal === 'lose_weight' ? `${currentWeight - 5} kg` :
                   onboardingData.goal === 'gain_muscle' ? `${currentWeight + 3} kg` : `${currentWeight} kg`;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.step}>10 of 11</Text>
        <Text style={styles.title}>Your projected progress</Text>
        <View style={styles.projection}>
          <Text style={styles.currentLabel}>Current</Text>
          <Text style={styles.currentWeight}>{currentWeight} kg</Text>
          <Text style={styles.arrow}>-&gt;</Text>
          <Text style={styles.goalLabel}>Goal</Text>
          <Text style={styles.goalWeight}>{goalText}</Text>
        </View>
        <Text style={styles.message}>
          Based on your profile, you can reach your goal in about 8-12 weeks with consistent tracking.
        </Text>
        <View style={styles.rewardBox}>
          <Text style={styles.rewardTitle}>Plus, earn STRK tokens!</Text>
          <Text style={styles.rewardText}>
            Log meals daily to earn crypto rewards. Build streaks for multiplied earnings.
          </Text>
        </View>
      </View>
      <Pressable style={styles.nextButton} onPress={() => router.push('/(onboarding)/privacy')}>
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
  projection: { alignItems: 'center', marginBottom: spacing.xl },
  currentLabel: { fontSize: 14, color: colors.textMuted },
  currentWeight: { fontSize: 36, fontWeight: '700', color: colors.primary },
  arrow: { fontSize: 24, color: colors.textMuted, marginVertical: spacing.sm },
  goalLabel: { fontSize: 14, color: colors.success },
  goalWeight: { fontSize: 36, fontWeight: '700', color: colors.success },
  message: { fontSize: 16, color: colors.textSecondary, textAlign: 'center', lineHeight: 24, marginBottom: spacing.xl },
  rewardBox: { backgroundColor: '#FFF8F0', borderRadius: 12, padding: spacing.lg, borderWidth: 1, borderColor: '#FFE0C0' },
  rewardTitle: { fontSize: 18, fontWeight: '700', color: colors.accent, marginBottom: spacing.sm },
  rewardText: { fontSize: 14, color: colors.textSecondary, lineHeight: 20 },
  nextButton: { backgroundColor: colors.primary, marginHorizontal: spacing.lg, marginBottom: spacing.xl, paddingVertical: 16, borderRadius: 12, alignItems: 'center' },
  nextButtonText: { color: '#FFFFFF', fontSize: 18, fontWeight: '700' },
});
