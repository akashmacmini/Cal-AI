import { View, Text, StyleSheet, Pressable, SafeAreaView, Alert } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../services/api';
import { useRewardsStore } from '../../store/rewards';
import { colors, spacing } from '../../constants/theme';
import { useState } from 'react';

export default function FoodResultScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    foodName: string;
    calories: string;
    proteinG: string;
    carbsG: string;
    fatG: string;
    servingSize: string;
    confidence: string;
    inputMethod: string;
  }>();
  const queryClient = useQueryClient();
  const { setRewardEarned } = useRewardsStore();
  const [mealType, setMealType] = useState<string>('lunch');

  const logMutation = useMutation({
    mutationFn: async (confirmed: boolean) => {
      const res = await api.post('/food-logs', {
        mealType,
        inputMethod: params.inputMethod || 'photo',
        foodName: params.foodName,
        aiCalories: parseInt(params.calories || '0'),
        confirmedCalories: parseInt(params.calories || '0'),
        macros: {
          proteinG: parseFloat(params.proteinG || '0'),
          carbsG: parseFloat(params.carbsG || '0'),
          fatG: parseFloat(params.fatG || '0'),
        },
        userConfirmed: confirmed,
        servingSize: params.servingSize,
        servingCount: 1,
      });
      return res.data.data;
    },
    onSuccess: (data) => {
      if (data.rewardEarned > 0) {
        setRewardEarned(data.rewardEarned);
      }
      queryClient.invalidateQueries({ queryKey: ['food-logs'] });
      queryClient.invalidateQueries({ queryKey: ['nutrition-daily'] });
      queryClient.invalidateQueries({ queryKey: ['wallet-balance'] });
      queryClient.invalidateQueries({ queryKey: ['wallet-activity'] });
      queryClient.invalidateQueries({ queryKey: ['streak'] });
      router.dismissAll();
    },
    onError: () => Alert.alert('Error', 'Failed to log food'),
  });

  const mealTypes = ['breakfast', 'lunch', 'dinner', 'snack'];

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()}>
          <Text style={styles.backText}>Back</Text>
        </Pressable>
        <Text style={styles.title}>Food Detected</Text>
        <View style={{ width: 40 }} />
      </View>

      <View style={styles.resultCard}>
        <Text style={styles.foodName}>{params.foodName}</Text>
        <Text style={styles.serving}>{params.servingSize}</Text>
        <Text style={styles.confidence}>{Math.round(parseFloat(params.confidence || '0') * 100)}% confidence</Text>

        <View style={styles.macroRow}>
          <View style={styles.macroItem}>
            <Text style={styles.macroValue}>{params.calories}</Text>
            <Text style={styles.macroLabel}>Calories</Text>
          </View>
          <View style={styles.macroItem}>
            <Text style={styles.macroValue}>{params.proteinG}g</Text>
            <Text style={styles.macroLabel}>Protein</Text>
          </View>
          <View style={styles.macroItem}>
            <Text style={styles.macroValue}>{params.carbsG}g</Text>
            <Text style={styles.macroLabel}>Carbs</Text>
          </View>
          <View style={styles.macroItem}>
            <Text style={styles.macroValue}>{params.fatG}g</Text>
            <Text style={styles.macroLabel}>Fat</Text>
          </View>
        </View>
      </View>

      <Text style={styles.mealLabel}>Meal type</Text>
      <View style={styles.mealTypes}>
        {mealTypes.map((mt) => (
          <Pressable
            key={mt}
            style={[styles.mealChip, mealType === mt && styles.mealChipActive]}
            onPress={() => setMealType(mt)}
          >
            <Text style={[styles.mealChipText, mealType === mt && styles.mealChipTextActive]}>
              {mt.charAt(0).toUpperCase() + mt.slice(1)}
            </Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.actions}>
        <Pressable style={styles.confirmButton} onPress={() => logMutation.mutate(true)}>
          <Text style={styles.confirmButtonText}>Confirm & Log (+3 STRK)</Text>
        </Pressable>
        <Pressable style={styles.quickLogButton} onPress={() => logMutation.mutate(false)}>
          <Text style={styles.quickLogText}>Quick Log (+2 STRK)</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: spacing.lg, paddingVertical: spacing.md },
  backText: { fontSize: 17, color: colors.primary },
  title: { fontSize: 17, fontWeight: '600', color: colors.primary },
  resultCard: { backgroundColor: colors.surface, borderRadius: 16, padding: spacing.xl, marginHorizontal: spacing.lg, marginTop: spacing.lg, alignItems: 'center' },
  foodName: { fontSize: 24, fontWeight: '800', color: colors.primary, textAlign: 'center' },
  serving: { fontSize: 16, color: colors.textSecondary, marginTop: 4 },
  confidence: { fontSize: 14, color: colors.success, marginTop: 4 },
  macroRow: { flexDirection: 'row', marginTop: spacing.lg, gap: spacing.lg },
  macroItem: { alignItems: 'center' },
  macroValue: { fontSize: 20, fontWeight: '700', color: colors.primary },
  macroLabel: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  mealLabel: { fontSize: 16, fontWeight: '600', color: colors.primary, marginHorizontal: spacing.lg, marginTop: spacing.xl, marginBottom: spacing.sm },
  mealTypes: { flexDirection: 'row', paddingHorizontal: spacing.lg, gap: spacing.sm },
  mealChip: { paddingVertical: 10, paddingHorizontal: spacing.md, borderRadius: 20, borderWidth: 1, borderColor: colors.border },
  mealChipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  mealChipText: { fontSize: 14, fontWeight: '600', color: colors.primary },
  mealChipTextActive: { color: '#fff' },
  actions: { marginTop: 'auto', paddingHorizontal: spacing.lg, paddingBottom: spacing.xl, gap: spacing.sm },
  confirmButton: { backgroundColor: colors.primary, paddingVertical: 16, borderRadius: 12, alignItems: 'center' },
  confirmButtonText: { color: '#fff', fontSize: 17, fontWeight: '700' },
  quickLogButton: { paddingVertical: 16, borderRadius: 12, alignItems: 'center', borderWidth: 1, borderColor: colors.border },
  quickLogText: { fontSize: 17, fontWeight: '600', color: colors.primary },
});
