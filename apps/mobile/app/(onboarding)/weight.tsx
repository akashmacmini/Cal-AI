import { View, Text, StyleSheet, Pressable, SafeAreaView, TextInput, Keyboard, TouchableWithoutFeedback, InputAccessoryView, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuthStore } from '../../store/auth';
import { colors, spacing } from '../../constants/theme';

const INPUT_ACCESSORY_ID = 'weight-input';

export default function WeightScreen() {
  const router = useRouter();
  const { onboardingData, setOnboardingField } = useAuthStore();

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <SafeAreaView style={styles.container}>
        <View style={styles.content}>
          <Text style={styles.step}>6 of 11</Text>
          <Text style={styles.title}>What's your current weight?</Text>
          <View style={styles.inputRow}>
            <TextInput
              style={styles.input}
              keyboardType="decimal-pad"
              placeholder="70"
              placeholderTextColor={colors.textMuted}
              value={onboardingData.weightKg?.toString() || ''}
              onChangeText={(v) => setOnboardingField('weightKg', parseFloat(v) || undefined)}
              maxLength={5}
              inputAccessoryViewID={Platform.OS === 'ios' ? INPUT_ACCESSORY_ID : undefined}
            />
            <Text style={styles.unit}>kg</Text>
          </View>
        </View>
        <Pressable
          style={[styles.nextButton, !onboardingData.weightKg && styles.nextButtonDisabled]}
          disabled={!onboardingData.weightKg}
          onPress={() => router.push('/(onboarding)/goal')}
        >
          <Text style={styles.nextButtonText}>Continue</Text>
        </Pressable>
        {Platform.OS === 'ios' && (
          <InputAccessoryView nativeID={INPUT_ACCESSORY_ID}>
            <View style={styles.accessory}>
              <Pressable onPress={Keyboard.dismiss}>
                <Text style={styles.doneText}>Done</Text>
              </Pressable>
            </View>
          </InputAccessoryView>
        )}
      </SafeAreaView>
    </TouchableWithoutFeedback>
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
  accessory: { backgroundColor: '#f1f1f1', paddingHorizontal: 16, paddingVertical: 10, alignItems: 'flex-end', borderTopWidth: 1, borderTopColor: colors.border },
  doneText: { fontSize: 17, fontWeight: '600', color: '#007AFF' },
});
