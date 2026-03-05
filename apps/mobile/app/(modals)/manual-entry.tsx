import { View, Text, StyleSheet, Pressable, SafeAreaView, TextInput, Alert, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../services/api';
import { useRewardsStore } from '../../store/rewards';
import { colors, spacing } from '../../constants/theme';
import { useState } from 'react';

export default function ManualEntryScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { setRewardEarned } = useRewardsStore();
  const [foodName, setFoodName] = useState('');
  const [calories, setCalories] = useState('');
  const [proteinG, setProteinG] = useState('');
  const [carbsG, setCarbsG] = useState('');
  const [fatG, setFatG] = useState('');
  const [mealType, setMealType] = useState('lunch');

  const logMutation = useMutation({
    mutationFn: async () => {
      const res = await api.post('/food-logs', {
        mealType,
        inputMethod: 'manual',
        foodName,
        confirmedCalories: parseInt(calories) || 0,
        macros: { proteinG: parseFloat(proteinG) || 0, carbsG: parseFloat(carbsG) || 0, fatG: parseFloat(fatG) || 0 },
        userConfirmed: true,
        servingCount: 1,
      });
      return res.data.data;
    },
    onSuccess: (data) => {
      if (data.rewardEarned > 0) setRewardEarned(data.rewardEarned);
      queryClient.invalidateQueries({ queryKey: ['food-logs'] });
      queryClient.invalidateQueries({ queryKey: ['nutrition-daily'] });
      queryClient.invalidateQueries({ queryKey: ['wallet-balance'] });
      router.dismissAll();
    },
    onError: () => Alert.alert('Error', 'Failed to log food'),
  });

  const mealTypes = ['breakfast', 'lunch', 'dinner', 'snack'];

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()}>
          <Text style={styles.backText}>Cancel</Text>
        </Pressable>
        <Text style={styles.title}>Manual Entry</Text>
        <View style={{ width: 60 }} />
      </View>
      <ScrollView style={styles.form}>
        <Text style={styles.label}>Food Name</Text>
        <TextInput style={styles.input} value={foodName} onChangeText={setFoodName} placeholder="e.g., Grilled Chicken" />

        <Text style={styles.label}>Calories</Text>
        <TextInput style={styles.input} value={calories} onChangeText={setCalories} keyboardType="numeric" placeholder="280" />

        <Text style={styles.label}>Protein (g)</Text>
        <TextInput style={styles.input} value={proteinG} onChangeText={setProteinG} keyboardType="decimal-pad" placeholder="42" />

        <Text style={styles.label}>Carbs (g)</Text>
        <TextInput style={styles.input} value={carbsG} onChangeText={setCarbsG} keyboardType="decimal-pad" placeholder="0" />

        <Text style={styles.label}>Fat (g)</Text>
        <TextInput style={styles.input} value={fatG} onChangeText={setFatG} keyboardType="decimal-pad" placeholder="12" />

        <Text style={styles.label}>Meal Type</Text>
        <View style={styles.mealTypes}>
          {mealTypes.map((mt) => (
            <Pressable key={mt} style={[styles.mealChip, mealType === mt && styles.mealChipActive]} onPress={() => setMealType(mt)}>
              <Text style={[styles.mealChipText, mealType === mt && styles.mealChipTextActive]}>{mt}</Text>
            </Pressable>
          ))}
        </View>

        <Pressable
          style={[styles.logButton, !foodName && styles.buttonDisabled]}
          disabled={!foodName}
          onPress={() => logMutation.mutate()}
        >
          <Text style={styles.logButtonText}>Log Food (+1 STRK)</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: spacing.lg, paddingVertical: spacing.md },
  backText: { fontSize: 17, color: colors.primary },
  title: { fontSize: 17, fontWeight: '600', color: colors.primary },
  form: { flex: 1, paddingHorizontal: spacing.lg },
  label: { fontSize: 14, fontWeight: '600', color: colors.textSecondary, marginTop: spacing.md, marginBottom: spacing.xs },
  input: { borderWidth: 1, borderColor: colors.border, borderRadius: 12, padding: spacing.md, fontSize: 16 },
  mealTypes: { flexDirection: 'row', gap: spacing.sm, flexWrap: 'wrap' },
  mealChip: { paddingVertical: 8, paddingHorizontal: spacing.md, borderRadius: 20, borderWidth: 1, borderColor: colors.border },
  mealChipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  mealChipText: { fontSize: 14, fontWeight: '600', color: colors.primary },
  mealChipTextActive: { color: '#fff' },
  logButton: { backgroundColor: colors.primary, paddingVertical: 16, borderRadius: 12, alignItems: 'center', marginTop: spacing.xl, marginBottom: spacing.xxl },
  buttonDisabled: { opacity: 0.3 },
  logButtonText: { color: '#fff', fontSize: 17, fontWeight: '700' },
});
