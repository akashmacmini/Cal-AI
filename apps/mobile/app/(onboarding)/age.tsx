import { View, Text, StyleSheet, Pressable, SafeAreaView, TextInput } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuthStore } from '../../store/auth';
import { colors, spacing } from '../../constants/theme';

export default function AgeScreen() {
  const router = useRouter();
  const { onboardingData, setOnboardingField } = useAuthStore();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.step}>4 of 11</Text>
        <Text style={styles.title}>How old are you?</Text>
        <TextInput
          style={styles.input}
          keyboardType="numeric"
          placeholder="25"
          placeholderTextColor={colors.textMuted}
          value={onboardingData.age?.toString() || ''}
          onChangeText={(v) => setOnboardingField('age', parseInt(v) || undefined)}
          maxLength={3}
        />
      </View>
      <Pressable
        style={[styles.nextButton, !onboardingData.age && styles.nextButtonDisabled]}
        disabled={!onboardingData.age}
        onPress={() => router.push('/(onboarding)/height')}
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
  input: { fontSize: 48, fontWeight: '700', color: colors.primary, textAlign: 'center', borderBottomWidth: 2, borderBottomColor: colors.border, paddingBottom: spacing.md },
  nextButton: { backgroundColor: colors.primary, marginHorizontal: spacing.lg, marginBottom: spacing.xl, paddingVertical: 16, borderRadius: 12, alignItems: 'center' },
  nextButtonDisabled: { opacity: 0.3 },
  nextButtonText: { color: '#FFFFFF', fontSize: 18, fontWeight: '700' },
});
