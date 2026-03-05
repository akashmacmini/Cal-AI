import { View, Text, StyleSheet, Pressable, SafeAreaView, Alert } from 'react-native';
import { useAuthStore } from '../../store/auth';
import { useAuth } from '../../providers/AuthProvider';
import { api } from '../../services/api';
import { colors, spacing } from '../../constants/theme';

export default function PrivacyScreen() {
  const { onboardingData, resetOnboarding } = useAuthStore();
  const { refreshUser } = useAuth();

  async function handleComplete() {
    try {
      // Save profile data
      await api.put('/users/profile', {
        gender: onboardingData.gender,
        age: onboardingData.age,
        heightCm: onboardingData.heightCm,
        weightKg: onboardingData.weightKg,
        goal: onboardingData.goal,
        goalSpeed: onboardingData.goalSpeed,
        workoutFrequency: onboardingData.workoutFrequency,
        barriers: onboardingData.barriers || [],
        discoverySource: onboardingData.discoverySource,
      });

      // Complete onboarding (triggers TDEE calculation)
      await api.post('/users/complete-onboarding');
      resetOnboarding();
      await refreshUser();
    } catch (e: any) {
      Alert.alert('Error', e.message || 'Failed to complete onboarding');
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.step}>11 of 11</Text>
        <Text style={styles.title}>Your privacy matters</Text>
        <View style={styles.items}>
          <View style={styles.item}>
            <Text style={styles.itemIcon}>*</Text>
            <Text style={styles.itemText}>Your data is encrypted and never sold</Text>
          </View>
          <View style={styles.item}>
            <Text style={styles.itemIcon}>*</Text>
            <Text style={styles.itemText}>Photos are processed securely and deleted after analysis</Text>
          </View>
          <View style={styles.item}>
            <Text style={styles.itemIcon}>*</Text>
            <Text style={styles.itemText}>Your wallet is non-custodial - only you control your tokens</Text>
          </View>
          <View style={styles.item}>
            <Text style={styles.itemIcon}>*</Text>
            <Text style={styles.itemText}>You can delete your account and data at any time</Text>
          </View>
        </View>
      </View>
      <Pressable style={styles.nextButton} onPress={handleComplete}>
        <Text style={styles.nextButtonText}>Let's Go!</Text>
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { flex: 1, paddingHorizontal: spacing.lg, paddingTop: spacing.xl },
  step: { fontSize: 14, color: colors.textMuted, marginBottom: spacing.sm },
  title: { fontSize: 28, fontWeight: '700', color: colors.primary, marginBottom: spacing.xl },
  items: { gap: spacing.lg },
  item: { flexDirection: 'row', gap: spacing.md },
  itemIcon: { fontSize: 20, color: colors.success },
  itemText: { fontSize: 16, color: colors.textPrimary, flex: 1, lineHeight: 24 },
  nextButton: { backgroundColor: colors.primary, marginHorizontal: spacing.lg, marginBottom: spacing.xl, paddingVertical: 16, borderRadius: 12, alignItems: 'center' },
  nextButtonText: { color: '#FFFFFF', fontSize: 18, fontWeight: '700' },
});
