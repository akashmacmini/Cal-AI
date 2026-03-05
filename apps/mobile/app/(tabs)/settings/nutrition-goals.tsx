import { View, Text, StyleSheet, SafeAreaView, TextInput, Pressable, Alert, ScrollView } from 'react-native';
import { useState } from 'react';
import { useAuth } from '../../../providers/AuthProvider';
import { api } from '../../../services/api';
import { colors, spacing } from '../../../constants/theme';

export default function NutritionGoalsScreen() {
  const { user, refreshUser } = useAuth();
  const [goals, setGoals] = useState({
    dailyCalories: String(user?.dailyCalories || 2000),
    proteinG: String(user?.proteinG || 150),
    carbsG: String(user?.carbsG || 200),
    fatG: String(user?.fatG || 67),
    waterMl: String(user?.waterMl || 2500),
  });

  async function handleSave() {
    try {
      await api.put('/users/nutrition-goals', {
        dailyCalories: parseInt(goals.dailyCalories),
        proteinG: parseInt(goals.proteinG),
        carbsG: parseInt(goals.carbsG),
        fatG: parseInt(goals.fatG),
        waterMl: parseInt(goals.waterMl),
      });
      await refreshUser();
      Alert.alert('Saved', 'Nutrition goals updated');
    } catch {
      Alert.alert('Error', 'Failed to save');
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.content}>
        <Text style={styles.title}>Nutrition Goals</Text>
        {[
          { label: 'Daily Calories', key: 'dailyCalories', unit: 'kcal' },
          { label: 'Protein', key: 'proteinG', unit: 'g' },
          { label: 'Carbs', key: 'carbsG', unit: 'g' },
          { label: 'Fat', key: 'fatG', unit: 'g' },
          { label: 'Water', key: 'waterMl', unit: 'ml' },
        ].map((field) => (
          <View key={field.key}>
            <Text style={styles.label}>{field.label} ({field.unit})</Text>
            <TextInput
              style={styles.input}
              keyboardType="numeric"
              value={(goals as any)[field.key]}
              onChangeText={(v) => setGoals((g) => ({ ...g, [field.key]: v }))}
            />
          </View>
        ))}
        <Pressable style={styles.saveButton} onPress={handleSave}>
          <Text style={styles.saveButtonText}>Save Goals</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { flex: 1, paddingHorizontal: spacing.lg, paddingTop: spacing.xl },
  title: { fontSize: 28, fontWeight: '700', color: colors.primary, marginBottom: spacing.lg },
  label: { fontSize: 14, fontWeight: '600', color: colors.textSecondary, marginBottom: spacing.xs, marginTop: spacing.md },
  input: { borderWidth: 1, borderColor: colors.border, borderRadius: 12, padding: spacing.md, fontSize: 16 },
  saveButton: { backgroundColor: colors.primary, paddingVertical: 16, borderRadius: 12, alignItems: 'center', marginTop: spacing.xl, marginBottom: spacing.xxl },
  saveButtonText: { color: '#fff', fontSize: 17, fontWeight: '700' },
});
